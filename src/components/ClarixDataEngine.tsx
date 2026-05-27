/**
 * Nexus Data Engine — Full Platform View
 * Tabs: Connectors · Pipelines · Catalog · Quality
 * Fetches from FastAPI backend (localhost:8000); falls back to embedded mock data.
 */
import { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:8000/api/data';

// ─── Types ────────────────────────────────────────────────────────────────────

type SourceStatus = 'connected' | 'warning' | 'error' | 'not_configured';
type PipelineStatus = 'idle' | 'running' | 'failed' | 'scheduled';
type DataLayer = 'Bronze' | 'Silver' | 'Gold';

interface DataSource {
  id: string; name: string; type: string; icon: string;
  status: SourceStatus; last_sync: string | null;
  rows_synced: number; latency_ms: number | null;
}
interface Pipeline {
  id: string; name: string; source_id: string; destination: string;
  schedule: string; status: PipelineStatus;
  last_run: string | null; duration_s: number | null; rows: number | null;
}
interface Column { name: string; type: string; }
interface Dataset {
  id: string; source_id: string; source_name: string; name: string;
  layer: DataLayer; row_count: number; column_count: number;
  last_seen: string; columns?: Column[];
}
interface QualityScore {
  dataset_id: string; dataset_name: string; score: number;
  completeness: number; freshness: number; uniqueness: number;
  type_conformity: number; computed_at: string; issues: number;
}

// ─── Design tokens ────────────────────────────────────────────────────────────

const c = {
  bg:           '#0a0f1e',
  surface:      'rgba(255,255,255,0.03)',
  surfaceHover: 'rgba(255,255,255,0.06)',
  border:       'rgba(255,255,255,0.07)',
  accent:       '#3b82f6',
  success:      '#10b981',
  warning:      '#f59e0b',
  danger:       '#ef4444',
  purple:       '#a855f7',
  gold:         '#fcc419',
  text:         '#f8fafc',
  muted:        '#94a3b8',
  dimmed:       '#475569',
};

const STATUS_COLOR: Record<string, string> = {
  connected:      c.success, idle: c.muted, running: c.accent,
  failed:         c.danger,  warning: c.warning, error: c.danger,
  not_configured: c.dimmed,  scheduled: c.purple,
};
const LAYER_COLOR: Record<DataLayer, string> = {
  Bronze: '#ff6b6b', Silver: '#3b82f6', Gold: '#fcc419',
};

// ─── Fallback data (when backend is offline) ──────────────────────────────────

const FB_SOURCES: DataSource[] = [
  { id: 'sap-s4',       name: 'SAP S/4HANA',          type: 'ERP',     icon: '🏭', status: 'connected',      last_sync: '2026-05-02T08:14:00Z', rows_synced: 14500, latency_ms: 42   },
  { id: 'dynamics-bc',  name: 'Dynamics BC',            type: 'ERP',     icon: '🔵', status: 'connected',      last_sync: '2026-05-02T07:55:00Z', rows_synced: 9200,  latency_ms: 68   },
  { id: 'navision',     name: 'Navision 2015/2016',     type: 'ERP',     icon: '📦', status: 'warning',        last_sync: '2026-05-01T22:00:00Z', rows_synced: 4100,  latency_ms: 210  },
  { id: 'abacus',       name: 'Abacus (Optimus)',       type: 'ERP',     icon: '🧮', status: 'connected',      last_sync: '2026-05-02T06:30:00Z', rows_synced: 2800,  latency_ms: 91   },
  { id: 'gestimum',     name: 'Gestimum (SteriPEN)',    type: 'ERP',     icon: '🇫🇷', status: 'error',          last_sync: '2026-04-30T14:00:00Z', rows_synced: 0,     latency_ms: null },
  { id: 'jira',         name: 'Jira (Atlassian)',       type: 'Project', icon: '🎯', status: 'connected',      last_sync: '2026-05-02T09:00:00Z', rows_synced: 340,   latency_ms: 55   },
  { id: 'azure-devops', name: 'Azure DevOps',           type: 'DevOps',  icon: '☁️', status: 'connected',      last_sync: '2026-05-02T08:50:00Z', rows_synced: 120,   latency_ms: 38   },
  { id: 'github',       name: 'GitHub',                 type: 'SCM',     icon: '🐙', status: 'connected',      last_sync: '2026-05-02T09:10:00Z', rows_synced: 890,   latency_ms: 44   },
  { id: 'gcp',          name: 'Google Cloud Platform',  type: 'Cloud',   icon: '🟡', status: 'not_configured', last_sync: null,                   rows_synced: 0,     latency_ms: null },
];

const FB_PIPELINES: Pipeline[] = [
  { id: 'pl-001', name: 'SAP → Gold: Sales KPI',               source_id: 'sap-s4',      destination: 'Gold Layer (Azure SQL)',  schedule: '0 6 * * *',    status: 'idle',    last_run: '2026-05-02T06:00:00Z', duration_s: 142,  rows: 14500 },
  { id: 'pl-002', name: 'Dynamics BC → Silver: Customer MDM',  source_id: 'dynamics-bc', destination: 'Silver Layer (Azure DL)', schedule: '0 */4 * * *',  status: 'running', last_run: '2026-05-02T08:00:00Z', duration_s: null, rows: null  },
  { id: 'pl-003', name: 'Finance Consolidation → Gold',        source_id: 'multi',       destination: 'Gold Layer (Azure SQL)',  schedule: '0 23 * * 0',   status: 'idle',    last_run: '2026-04-27T23:00:00Z', duration_s: 891,  rows: 31200 },
  { id: 'pl-004', name: 'Gestimum → Bronze (Raw Ingest)',      source_id: 'gestimum',    destination: 'Bronze Layer (ADLS)',     schedule: '0 2 * * *',    status: 'failed',  last_run: '2026-04-30T02:00:00Z', duration_s: 12,   rows: 0     },
  { id: 'pl-005', name: 'GitHub → Data Catalog (Lineage)',     source_id: 'github',      destination: 'Catalog (Metadata)',      schedule: '0 10 * * 1-5', status: 'idle',    last_run: '2026-05-02T10:00:00Z', duration_s: 18,   rows: 890   },
];

const FB_CATALOG: Dataset[] = [
  { id: 'ds-001', source_id: 'sap-s4',      source_name: 'SAP S/4HANA', name: 'SAP_SALES_ORDERS',       layer: 'Bronze', row_count: 14500, column_count: 24, last_seen: '2026-05-02T08:14:00Z',
    columns: [{ name: 'ORDER_ID', type: 'VARCHAR' }, { name: 'CUSTOMER_ID', type: 'VARCHAR' }, { name: 'AMOUNT', type: 'DECIMAL' }, { name: 'CURRENCY', type: 'CHAR(3)' }, { name: 'ORDER_DATE', type: 'DATE' }, { name: 'SALES_ORG', type: 'VARCHAR' }] },
  { id: 'ds-002', source_id: 'dynamics-bc', source_name: 'Dynamics BC', name: 'BC_CUSTOMER_MASTER',      layer: 'Silver', row_count: 9200,  column_count: 18, last_seen: '2026-05-02T07:55:00Z',
    columns: [{ name: 'CUSTOMER_NO', type: 'VARCHAR' }, { name: 'COMPANY_NAME', type: 'NVARCHAR' }, { name: 'COUNTRY', type: 'CHAR(2)' }, { name: 'REVENUE_YTD', type: 'DECIMAL' }, { name: 'CURRENCY', type: 'CHAR(3)' }] },
  { id: 'ds-003', source_id: 'sap-s4',      source_name: 'SAP S/4HANA', name: 'GOLDEN_CUSTOMER_RECORD',  layer: 'Gold',   row_count: 42891, column_count: 32, last_seen: '2026-05-02T08:20:00Z',
    columns: [{ name: 'ENTITY_ID', type: 'VARCHAR' }, { name: 'COMPANY_NAME', type: 'NVARCHAR' }, { name: 'TOTAL_REVENUE_CHF', type: 'DECIMAL' }, { name: 'CONFIDENCE_SCORE', type: 'FLOAT' }, { name: 'SOURCE_SYSTEMS', type: 'JSON' }] },
  { id: 'ds-004', source_id: 'navision',     source_name: 'Navision',    name: 'NAV_INVENTORY',           layer: 'Bronze', row_count: 4100,  column_count: 12, last_seen: '2026-05-01T22:00:00Z',
    columns: [{ name: 'ITEM_NO', type: 'VARCHAR' }, { name: 'QUANTITY', type: 'INTEGER' }, { name: 'LOCATION', type: 'VARCHAR' }, { name: 'UNIT_COST', type: 'DECIMAL' }] },
  { id: 'ds-005', source_id: 'gestimum',     source_name: 'Gestimum',    name: 'GS_PROCUREMENT',          layer: 'Bronze', row_count: 0,     column_count: 9,  last_seen: '2026-04-30T14:00:00Z',
    columns: [{ name: 'NUM_FOURNISSEUR', type: 'VARCHAR' }, { name: 'MONTANT', type: 'DECIMAL' }, { name: 'DEVISE', type: 'CHAR(3)' }, { name: 'DATE_FACTURE', type: 'DATE' }] },
  { id: 'ds-006', source_id: 'jira',         source_name: 'Jira',        name: 'JIRA_ISSUES',             layer: 'Silver', row_count: 340,   column_count: 15, last_seen: '2026-05-02T09:00:00Z',
    columns: [{ name: 'ISSUE_KEY', type: 'VARCHAR' }, { name: 'SUMMARY', type: 'TEXT' }, { name: 'STATUS', type: 'VARCHAR' }, { name: 'ASSIGNEE', type: 'VARCHAR' }, { name: 'PRIORITY', type: 'VARCHAR' }] },
];

const FB_QUALITY: QualityScore[] = [
  { dataset_id: 'ds-001', dataset_name: 'SAP_SALES_ORDERS',       score: 87, completeness: 92, freshness: 98, uniqueness: 89, type_conformity: 95, computed_at: '2026-05-02T08:15:00Z', issues: 3  },
  { dataset_id: 'ds-002', dataset_name: 'BC_CUSTOMER_MASTER',     score: 94, completeness: 97, freshness: 96, uniqueness: 91, type_conformity: 99, computed_at: '2026-05-02T07:56:00Z', issues: 1  },
  { dataset_id: 'ds-003', dataset_name: 'GOLDEN_CUSTOMER_RECORD', score: 98, completeness: 99, freshness: 97, uniqueness: 99, type_conformity: 99, computed_at: '2026-05-02T08:21:00Z', issues: 0  },
  { dataset_id: 'ds-004', dataset_name: 'NAV_INVENTORY',          score: 71, completeness: 78, freshness: 62, uniqueness: 85, type_conformity: 88, computed_at: '2026-05-01T22:01:00Z', issues: 8  },
  { dataset_id: 'ds-005', dataset_name: 'GS_PROCUREMENT',         score: 12, completeness: 0,  freshness: 5,  uniqueness: 0,  type_conformity: 40, computed_at: '2026-04-30T14:01:00Z', issues: 24 },
  { dataset_id: 'ds-006', dataset_name: 'JIRA_ISSUES',            score: 88, completeness: 90, freshness: 99, uniqueness: 95, type_conformity: 92, computed_at: '2026-05-02T09:01:00Z', issues: 2  },
];

// ─── Shared atoms ─────────────────────────────────────────────────────────────

function Pill({ label, color }: { label: string; color: string }) {
  return (
    <span style={{ background: color + '22', border: `1px solid ${color}44`, color, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
      {label.toUpperCase()}
    </span>
  );
}

function Btn({ label, onClick, variant = 'default', disabled = false, small = false }: { label: string; onClick?: () => void; variant?: 'primary' | 'danger' | 'ghost' | 'default'; disabled?: boolean; small?: boolean }) {
  const bg = variant === 'primary' ? c.accent : variant === 'danger' ? c.danger : 'rgba(255,255,255,0.08)';
  return (
    <button onClick={onClick} disabled={disabled} style={{ padding: small ? '4px 10px' : '6px 14px', fontSize: small ? 11 : 12, fontWeight: 600, borderRadius: 6, border: variant === 'ghost' ? `1px solid ${c.border}` : 'none', background: disabled ? 'rgba(255,255,255,0.04)' : bg, color: disabled ? c.dimmed : '#fff', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1, transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
      {label}
    </button>
  );
}

function QualityBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: c.muted }}>{label}</span>
        <span style={{ fontWeight: 700, color }}>{value}%</span>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 4, height: 5 }}>
        <div style={{ width: `${value}%`, background: color, borderRadius: 4, height: 5, transition: 'width 0.9s cubic-bezier(.4,0,.2,1)', boxShadow: `0 0 8px ${color}55` }} />
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? c.success : score >= 60 ? c.warning : c.danger;
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width={130} height={130} viewBox="0 0 130 130">
      <circle cx={65} cy={65} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={9} />
      <circle cx={65} cy={65} r={r} fill="none" stroke={color} strokeWidth={9}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        transform="rotate(-90 65 65)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <text x={65} y={70} textAnchor="middle" fill={color} fontSize={24} fontWeight={800} fontFamily="Inter, sans-serif">{score}</text>
      <text x={65} y={85} textAnchor="middle" fill={c.muted} fontSize={10} fontFamily="Inter, sans-serif">/ 100</text>
    </svg>
  );
}

function Toast({ msg }: { msg: string }) {
  return (
    <div style={{ position: 'fixed', bottom: 30, right: 30, background: '#1e293b', border: `1px solid ${c.accent}`, color: c.text, padding: '12px 20px', borderRadius: 10, fontSize: 13, fontWeight: 600, zIndex: 9999, boxShadow: `0 0 24px ${c.accent}44`, animation: 'fadeIn 0.2s ease' }}>
      ✓ {msg}
    </div>
  );
}

function fmtDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// ─── Sparkline ──────────────────────────────────────────────────────────────────

function Sparkline({ data, color, width = 90, height = 26 }: { data: number[]; color: string; width?: number; height?: number }) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const last = (pts.split(' ').slice(-1)[0] ?? '0,0').split(',');
  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.5} fill={color} />
    </svg>
  );
}

// ─── AddSourceModal ──────────────────────────────────────────────────────────

function AddSourceModal({ onClose, onAdd }: { onClose: () => void; onAdd: (src: DataSource) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('ERP');
  const [host, setHost] = useState('');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<null | boolean>(null);

  const iconMap: Record<string, string> = { ERP: '🏭', Project: '🎯', DevOps: '☁️', SCM: '🐙', Cloud: '🟡', Database: '🗄️', API: '🔌' };

  async function handleTest() {
    if (!host) return;
    setTesting(true); setTestResult(null);
    await new Promise(r => setTimeout(r, 1300));
    setTestResult(host.startsWith('http'));
    setTesting(false);
  }

  function handleSubmit() {
    if (!name.trim()) return;
    onAdd({
      id: `custom-${Date.now()}`, name: name.trim(), type,
      icon: iconMap[type] ?? '🔌',
      status: testResult ? 'connected' : 'not_configured',
      last_sync: testResult ? new Date().toISOString() : null,
      rows_synced: 0, latency_ms: testResult ? Math.floor(Math.random() * 80 + 30) : null,
    });
    onClose();
  }

  const inp: React.CSSProperties = { width: '100%', padding: '10px 14px', background: 'rgba(0,0,0,0.45)', border: `1px solid ${c.border}`, borderRadius: 8, color: c.text, fontSize: 13, outline: 'none' };
  const lbl: React.CSSProperties = { fontSize: 12, color: c.muted, marginBottom: 6, display: 'block' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, animation: 'fadeIn 0.2s ease' }}>
      <div style={{ background: '#111827', border: `1px solid ${c.border}`, borderRadius: 16, padding: 32, width: 500, boxShadow: '0 30px 70px rgba(0,0,0,0.7)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.text }}>🔌 Add Data Source</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: c.muted, fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={lbl}>Connector Name *</label><input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. SAP Production" style={inp} /></div>
            <div><label style={lbl}>Type</label><select value={type} onChange={e => setType(e.target.value)} style={{ ...inp, cursor: 'pointer' }}>{['ERP', 'Project', 'DevOps', 'SCM', 'Cloud', 'Database', 'API'].map(t => <option key={t} value={t}>{t}</option>)}</select></div>
          </div>
          <div><label style={lbl}>Host / Connection URL</label><input value={host} onChange={e => setHost(e.target.value)} placeholder="https://your-instance.example.com" style={inp} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={lbl}>Username / Client ID</label><input value={user} onChange={e => setUser(e.target.value)} placeholder="service_account" style={inp} /></div>
            <div><label style={lbl}>Password / Secret</label><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" style={inp} /></div>
          </div>
          {testResult !== null && (
            <div style={{ padding: '10px 14px', borderRadius: 8, background: testResult ? c.success + '18' : c.danger + '18', border: `1px solid ${testResult ? c.success : c.danger}40`, color: testResult ? c.success : c.danger, fontSize: 13, fontWeight: 700 }}>
              {testResult ? '✓ Connection successful — latency within acceptable range' : '✗ Connection failed — check URL and credentials'}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 10 }}>
            <Btn label={testing ? '⚡ Testing…' : '⚡ Test Connection'} onClick={handleTest} disabled={!host || testing} variant="ghost" />
            <div style={{ display: 'flex', gap: 10 }}>
              <Btn label="Cancel" onClick={onClose} variant="ghost" />
              <Btn label="Add Source" onClick={handleSubmit} variant="primary" disabled={!name.trim()} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── NewPipelineModal ─────────────────────────────────────────────────────────

function NewPipelineModal({ sources, onClose, onCreate }: { sources: DataSource[]; onClose: () => void; onCreate: (pl: Pipeline) => void }) {
  const [name, setName] = useState('');
  const [sourceId, setSourceId] = useState(sources[0]?.id ?? '');
  const [dest, setDest] = useState('Silver Layer (Azure DL)');
  const [schedule, setSchedule] = useState('0 6 * * *');

  const schedules = [
    { label: 'Hourly',        cron: '0 * * * *'   },
    { label: 'Daily 06:00',   cron: '0 6 * * *'   },
    { label: 'Daily 22:00',   cron: '0 22 * * *'  },
    { label: 'Weekly (Sun)',   cron: '0 23 * * 0'  },
    { label: 'Weekdays',      cron: '0 6 * * 1-5' },
  ];

  const inp: React.CSSProperties = { width: '100%', padding: '10px 14px', background: 'rgba(0,0,0,0.45)', border: `1px solid ${c.border}`, borderRadius: 8, color: c.text, fontSize: 13, outline: 'none' };
  const lbl: React.CSSProperties = { fontSize: 12, color: c.muted, marginBottom: 6, display: 'block' };

  function handleCreate() {
    if (!name.trim()) return;
    onCreate({ id: `pl-${Date.now()}`, name: name.trim(), source_id: sourceId, destination: dest, schedule, status: 'idle', last_run: null, duration_s: null, rows: null });
    onClose();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, animation: 'fadeIn 0.2s ease' }}>
      <div style={{ background: '#111827', border: `1px solid ${c.border}`, borderRadius: 16, padding: 32, width: 520, boxShadow: '0 30px 70px rgba(0,0,0,0.7)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: c.text }}>⚡ Create Pipeline</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: c.muted, fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={lbl}>Pipeline Name *</label><input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Navision → Gold: Customer MDM" style={inp} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div><label style={lbl}>Source Connector</label><select value={sourceId} onChange={e => setSourceId(e.target.value)} style={{ ...inp, cursor: 'pointer' }}>{sources.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</select></div>
            <div><label style={lbl}>Destination Layer</label><select value={dest} onChange={e => setDest(e.target.value)} style={{ ...inp, cursor: 'pointer' }}>{['Bronze Layer (ADLS)', 'Silver Layer (Azure DL)', 'Gold Layer (Azure SQL)', 'Catalog (Metadata)'].map(d => <option key={d} value={d}>{d}</option>)}</select></div>
          </div>
          <div>
            <label style={lbl}>Schedule</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {schedules.map(s => (
                <button key={s.cron} onClick={() => setSchedule(s.cron)} style={{ padding: '7px 16px', borderRadius: 20, border: `1px solid ${schedule === s.cron ? c.accent : c.border}`, background: schedule === s.cron ? c.accent + '25' : 'transparent', color: schedule === s.cron ? c.accent : c.muted, fontSize: 12, cursor: 'pointer', fontWeight: schedule === s.cron ? 700 : 400 }}>{s.label}</button>
              ))}
            </div>
            <div style={{ marginTop: 8, fontFamily: 'monospace', fontSize: 11, color: c.dimmed }}>cron: <span style={{ color: c.accent }}>{schedule}</span></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <Btn label="Cancel" onClick={onClose} variant="ghost" />
            <Btn label="Create Pipeline" onClick={handleCreate} variant="primary" disabled={!name.trim()} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Panel wrapper ────────────────────────────────────────────────────────────

function Panel({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: c.surface, border: `1px solid ${c.border}`, borderRadius: 12, padding: '24px', ...style }}>
      {children}
    </div>
  );
}

function SectionTitle({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, color: c.text }}>
        <span>{icon}</span>{title}
      </h3>
      {sub && <p style={{ margin: '4px 0 0', fontSize: 12, color: c.muted }}>{sub}</p>}
    </div>
  );
}

// ─── Tab: Connectors ─────────────────────────────────────────────────────────

function ConnectorsTab({ sources, onSync, onTest, syncingId, testingId, onAddSource }: {
  sources: DataSource[];
  onSync: (id: string) => void;
  onTest: (id: string) => void;
  syncingId: string | null;
  testingId: string | null;
  onAddSource: () => void;
}) {
  const counts = { connected: 0, warning: 0, error: 0, not_configured: 0 };
  sources.forEach(s => { counts[s.status] = (counts[s.status] || 0) + 1; });
  const totalRows = sources.reduce((sum, s) => sum + s.rows_synced, 0);
  const errorSources = sources.filter(s => s.status === 'error');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Error alert banner */}
      {errorSources.length > 0 && (
        <div style={{ background: c.danger + '12', border: `1px solid ${c.danger}35`, borderRadius: 10, padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: c.danger }}>{errorSources.length} connector{errorSources.length > 1 ? 's' : ''} in error state — sync disabled</div>
              <div style={{ fontSize: 12, color: c.muted, marginTop: 2 }}>Affected: {errorSources.map(s => s.name).join(', ')} · Check credentials and network reachability</div>
            </div>
          </div>
          <Btn label="View Logs" variant="ghost" small />
        </div>
      )}

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Sources',     value: sources.length,                   color: c.text    },
          { label: 'Connected',         value: counts.connected,                  color: c.success },
          { label: 'Warning / Error',   value: counts.warning + counts.error,     color: counts.warning + counts.error > 0 ? c.warning : c.muted },
          { label: 'Total Rows Synced', value: totalRows.toLocaleString(),         color: c.accent  },
        ].map(k => (
          <Panel key={k.label} style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: c.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: k.color }}>{k.value}</div>
          </Panel>
        ))}
      </div>

      {/* Section header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 13, color: c.muted }}><span style={{ fontWeight: 600, color: c.text }}>{sources.length}</span> connectors registered</div>
        <Btn label="+ Add Source" onClick={onAddSource} variant="primary" />
      </div>

      {/* Source grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {sources.map(src => {
          const sc = STATUS_COLOR[src.status] ?? c.muted;
          return (
            <Panel key={src.id} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{src.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: c.text }}>{src.name}</div>
                    <div style={{ fontSize: 11, color: c.dimmed }}>{src.type}</div>
                  </div>
                </div>
                <Pill label={src.status.replace('_', ' ')} color={sc} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 6, padding: '8px 10px' }}>
                  <div style={{ color: c.dimmed, marginBottom: 2 }}>Last sync</div>
                  <div style={{ color: c.text, fontWeight: 600 }}>{fmtDate(src.last_sync)}</div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 6, padding: '8px 10px' }}>
                  <div style={{ color: c.dimmed, marginBottom: 2 }}>Rows synced</div>
                  <div style={{ color: c.text, fontWeight: 600 }}>{src.rows_synced.toLocaleString()}</div>
                </div>
              </div>

              {src.latency_ms !== null && (
                <div style={{ fontSize: 12, color: c.muted, display: 'flex', gap: 4, alignItems: 'center' }}>
                  <span style={{ color: sc }}>●</span> Latency: <strong style={{ color: c.text }}>{src.latency_ms} ms</strong>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <Btn
                  label={testingId === src.id ? 'Testing…' : 'Test Connection'}
                  onClick={() => onTest(src.id)}
                  disabled={src.status === 'not_configured' || testingId === src.id}
                  small
                />
                <Btn
                  label={syncingId === src.id ? 'Syncing…' : 'Sync Now'}
                  onClick={() => onSync(src.id)}
                  variant="primary"
                  disabled={src.status === 'not_configured' || src.status === 'error' || syncingId === src.id}
                  small
                />
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

// ─── Tab: Pipelines ───────────────────────────────────────────────────────────

function PipelinesTab({ pipelines, onRun, logsMap, loadingLogs, onNewPipeline }: {
  pipelines: Pipeline[];
  onRun: (id: string) => void;
  logsMap: Record<string, string[]>;
  loadingLogs: string | null;
  onNewPipeline: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const statusCounts = pipelines.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Pipelines', value: pipelines.length, color: c.text    },
          { label: 'Running',         value: statusCounts.running  ?? 0, color: c.accent  },
          { label: 'Failed',          value: statusCounts.failed   ?? 0, color: c.danger  },
          { label: 'Idle',            value: statusCounts.idle     ?? 0, color: c.muted   },
        ].map(k => (
          <Panel key={k.label} style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: c.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: k.color }}>{k.value}</div>
          </Panel>
        ))}
      </div>

      {/* Pipeline list */}
      <Panel>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <SectionTitle icon="⚡" title="Pipeline Registry" sub="Click 'Logs' to view execution output · Running pipelines update automatically" />
          <Btn label="+ New Pipeline" onClick={onNewPipeline} variant="primary" />
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {['Pipeline', 'Source → Destination', 'Schedule', 'Status', 'Last Run', 'Rows', 'Actions'].map(h => (
                <th key={h} style={{ padding: '9px 12px', borderBottom: `1px solid ${c.border}`, color: c.dimmed, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', textAlign: 'left', letterSpacing: 0.7 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pipelines.map(pl => {
              const sc = STATUS_COLOR[pl.status] ?? c.muted;
              const isExpanded = expanded === pl.id;
              return (
                <>
                  <tr key={pl.id} style={{ borderBottom: `1px solid ${c.border}`, transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = c.surfaceHover)}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '12px 12px', color: c.text, fontWeight: 600, maxWidth: 220 }}>{pl.name}</td>
                    <td style={{ padding: '12px 12px', color: c.muted, fontSize: 12 }}>
                      <span style={{ color: c.accent }}>{pl.source_id}</span> → <span style={{ color: c.muted }}>{pl.destination}</span>
                    </td>
                    <td style={{ padding: '12px 12px', fontFamily: 'monospace', fontSize: 11, color: c.dimmed }}>{pl.schedule || '—'}</td>
                    <td style={{ padding: '12px 12px' }}><Pill label={pl.status} color={sc} /></td>
                    <td style={{ padding: '12px 12px', fontSize: 12, color: c.muted }}>{fmtDate(pl.last_run)}</td>
                    <td style={{ padding: '12px 12px', fontSize: 12, color: pl.rows ? c.text : c.dimmed }}>{pl.rows !== null ? pl.rows.toLocaleString() : '—'}</td>
                    <td style={{ padding: '12px 12px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Btn label={loadingLogs === pl.id ? '…' : '▶ Run'} onClick={() => onRun(pl.id)} disabled={pl.status === 'running'} small />
                        <Btn label={isExpanded ? 'Close' : 'Logs'} onClick={() => setExpanded(isExpanded ? null : pl.id)} variant="ghost" small />
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${pl.id}-logs`}>
                      <td colSpan={7} style={{ padding: '0 12px 12px' }}>
                        <div style={{ background: '#000d1a', border: `1px solid ${c.border}`, borderRadius: 8, padding: '14px 16px', fontFamily: 'monospace', fontSize: 12, color: '#4ade80', lineHeight: 1.9, maxHeight: 200, overflowY: 'auto' }}>
                          {(logsMap[pl.id] ?? ['No logs available. Run the pipeline first.']).map((line, i) => (
                            <div key={i} style={{ color: line.includes('ERROR') || line.includes('FAILED') ? c.danger : line.includes('SUCCESS') ? c.success : '#7dd3fc' }}>{line}</div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

// ─── Tab: Catalog ─────────────────────────────────────────────────────────────

function CatalogTab({ catalog, onExport }: {
  catalog: Dataset[];
  onExport: (id: string, format: 'powerbi' | 'grafana' | 'csv') => void;
}) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Dataset | null>(null);

  const filtered = catalog.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.source_name.toLowerCase().includes(search.toLowerCase())
  );

  const byCounts = { Bronze: 0, Silver: 0, Gold: 0 };
  catalog.forEach(d => byCounts[d.layer]++);

  return (
    <div style={{ display: 'flex', gap: 20 }}>
      {/* Main panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
        {/* Layer stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <Panel style={{ padding: '14px 18px' }}>
            <div style={{ fontSize: 11, color: c.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 5 }}>Total Datasets</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: c.text }}>{catalog.length}</div>
          </Panel>
          {(['Bronze', 'Silver', 'Gold'] as DataLayer[]).map(layer => (
            <Panel key={layer} style={{ padding: '14px 18px' }}>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 5, color: LAYER_COLOR[layer] }}>{layer}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: c.text }}>{byCounts[layer]}</div>
            </Panel>
          ))}
        </div>

        {/* Search + table */}
        <Panel>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <SectionTitle icon="📚" title="Dataset Catalog" />
            <input
              type="text"
              placeholder="Search datasets or sources…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ padding: '8px 14px', background: 'rgba(0,0,0,0.3)', border: `1px solid ${c.border}`, borderRadius: 8, color: c.text, fontSize: 13, width: 240, outline: 'none' }}
            />
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Dataset', 'Source', 'Layer', 'Rows', 'Columns', 'Last Seen'].map(h => (
                  <th key={h} style={{ padding: '9px 12px', borderBottom: `1px solid ${c.border}`, color: c.dimmed, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', textAlign: 'left', letterSpacing: 0.7 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(ds => (
                <tr key={ds.id}
                  onClick={() => setSelected(selected?.id === ds.id ? null : ds)}
                  style={{ borderBottom: `1px solid ${c.border}`, cursor: 'pointer', background: selected?.id === ds.id ? c.surfaceHover : 'transparent', transition: 'background 0.15s' }}
                  onMouseEnter={e => { if (selected?.id !== ds.id) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                  onMouseLeave={e => { if (selected?.id !== ds.id) e.currentTarget.style.background = 'transparent'; }}>
                  <td style={{ padding: '12px 12px', fontWeight: 600, color: c.text, fontFamily: 'monospace', fontSize: 12 }}>{ds.name}</td>
                  <td style={{ padding: '12px 12px', color: c.muted }}>{ds.source_name}</td>
                  <td style={{ padding: '12px 12px' }}>
                    <span style={{ background: LAYER_COLOR[ds.layer] + '22', color: LAYER_COLOR[ds.layer], border: `1px solid ${LAYER_COLOR[ds.layer]}44`, borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{ds.layer}</span>
                  </td>
                  <td style={{ padding: '12px 12px', color: ds.row_count === 0 ? c.danger : c.text }}>{ds.row_count.toLocaleString()}</td>
                  <td style={{ padding: '12px 12px', color: c.muted }}>{ds.column_count}</td>
                  <td style={{ padding: '12px 12px', color: c.muted, fontSize: 12 }}>{fmtDate(ds.last_seen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: c.dimmed }}>No datasets match "{search}"</div>
          )}
        </Panel>
      </div>

      {/* Detail side panel */}
      {selected && (
        <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, animation: 'fadeIn 0.2s ease' }}>
          <Panel>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontWeight: 700, color: c.text, fontSize: 14 }}>{selected.name}</span>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: c.muted, fontSize: 18, cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ marginBottom: 14 }}>
              <Pill label={selected.layer} color={LAYER_COLOR[selected.layer]} />
            </div>
            <div style={{ fontSize: 12, color: c.muted, lineHeight: 2, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
              <div>Source: <strong style={{ color: c.text }}>{selected.source_name}</strong></div>
              <div>Rows: <strong style={{ color: c.text }}>{selected.row_count.toLocaleString()}</strong></div>
              <div>Columns: <strong style={{ color: c.text }}>{selected.column_count}</strong></div>
              <div>Last seen: <strong style={{ color: c.text }}>{fmtDate(selected.last_seen)}</strong></div>
            </div>
          </Panel>

          {/* Column schema */}
          {selected.columns && (
            <Panel>
              <div style={{ fontSize: 12, fontWeight: 700, color: c.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Schema</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.columns.map(col => (
                  <div key={col.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '6px 8px', background: 'rgba(0,0,0,0.2)', borderRadius: 6 }}>
                    <span style={{ color: c.text, fontFamily: 'monospace' }}>{col.name}</span>
                    <span style={{ color: c.accent, fontFamily: 'monospace', fontSize: 11 }}>{col.type}</span>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {/* Lineage */}
          <Panel>
            <div style={{ fontSize: 12, fontWeight: 700, color: c.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Lineage</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <div style={{ background: c.accent + '22', border: `1px solid ${c.accent}44`, color: c.accent, padding: '6px 10px', borderRadius: 6, fontWeight: 600 }}>{selected.source_name}</div>
              <span style={{ color: c.dimmed }}>→</span>
              <div style={{ background: LAYER_COLOR[selected.layer] + '22', border: `1px solid ${LAYER_COLOR[selected.layer]}44`, color: LAYER_COLOR[selected.layer], padding: '6px 10px', borderRadius: 6, fontWeight: 600 }}>{selected.layer}</div>
              {selected.layer === 'Gold' && (
                <>
                  <span style={{ color: c.dimmed }}>→</span>
                  <div style={{ background: c.warning + '22', border: `1px solid ${c.warning}44`, color: c.warning, padding: '6px 10px', borderRadius: 6, fontWeight: 600 }}>Power BI</div>
                </>
              )}
            </div>
          </Panel>

          {/* Export */}
          <Panel>
            <div style={{ fontSize: 12, fontWeight: 700, color: c.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Export</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button onClick={() => onExport(selected.id, 'powerbi')} style={{ padding: '10px 14px', background: '#f2c81122', border: `1px solid #f2c81144`, color: '#f2c811', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, textAlign: 'left' }}>
                📊 Export to Power BI (OData)
              </button>
              <button onClick={() => onExport(selected.id, 'grafana')} style={{ padding: '10px 14px', background: '#f4814022', border: `1px solid #f4814044`, color: '#f48140', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, textAlign: 'left' }}>
                📈 Export to Grafana (SimpleJSON)
              </button>
              <button onClick={() => onExport(selected.id, 'csv')} style={{ padding: '10px 14px', background: c.success + '22', border: `1px solid ${c.success}44`, color: c.success, borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, textAlign: 'left' }}>
                ⬇ Download CSV
              </button>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}

// ─── Tab: Quality ─────────────────────────────────────────────────────────────

function QualityTab({ quality }: { quality: QualityScore[] }) {
  const overall = quality.length > 0 ? Math.round(quality.reduce((s, q) => s + q.score, 0) / quality.length) : 0;
  const worstDatasets = [...quality].sort((a, b) => a.score - b.score).slice(0, 3);
  const totalIssues = quality.reduce((s, q) => s + q.issues, 0);

  const qColor = (v: number) => v >= 80 ? c.success : v >= 60 ? c.warning : c.danger;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr 1fr', gap: 16, alignItems: 'stretch' }}>
        <Panel style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
          <ScoreRing score={overall} />
          <div style={{ fontSize: 12, color: c.muted, marginTop: 8, textAlign: 'center' }}>Platform Quality Score</div>
        </Panel>
        {[
          { label: 'Datasets Scored', value: quality.length,   color: c.text    },
          { label: 'Certified (Gold)', value: quality.filter(q => q.score >= 95).length, color: c.success },
          { label: 'Total Issues',    value: totalIssues,        color: totalIssues > 10 ? c.danger : c.warning },
        ].map(k => (
          <Panel key={k.label} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px' }}>
            <div style={{ fontSize: 11, color: c.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>{k.label}</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: k.color }}>{k.value}</div>
          </Panel>
        ))}
      </div>

      {/* Worst datasets alert */}
      {worstDatasets.some(d => d.score < 80) && (
        <div style={{ background: c.danger + '11', border: `1px solid ${c.danger}30`, borderRadius: 12, padding: '14px 20px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: c.danger, marginBottom: 10 }}>⚠ Datasets Requiring Attention</div>
          <div style={{ display: 'flex', gap: 12 }}>
            {worstDatasets.filter(d => d.score < 80).map(d => (
              <div key={d.dataset_id} style={{ flex: 1, background: 'rgba(0,0,0,0.3)', borderRadius: 8, padding: '10px 14px' }}>
                <div style={{ fontFamily: 'monospace', fontSize: 12, color: c.text, marginBottom: 4 }}>{d.dataset_name}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: qColor(d.score) }}>{d.score}<span style={{ fontSize: 13, color: c.muted }}>/100</span></div>
                <div style={{ fontSize: 11, color: c.danger, marginTop: 4 }}>{d.issues} issue{d.issues !== 1 ? 's' : ''}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Per-dataset score cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {quality.map(q => {
          const sc = qColor(q.score);
          // Simulated 7-day trend based on current score
          const trend = Array.from({ length: 7 }, (_el, i) => Math.max(0, Math.min(100,
            q.score + (i - 6) * 1.5 + (Math.sin(q.dataset_id.charCodeAt(3) + i) * 4)
          )));
          const trendArr = trend;
          const trendDir = trendArr[trendArr.length - 1] >= trendArr[0] ? 'up' : 'down';
          return (
            <Panel key={q.dataset_id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: 'monospace', fontSize: 11, color: c.text, fontWeight: 700, marginBottom: 3 }}>{q.dataset_name}</div>
                  <div style={{ fontSize: 11, color: c.dimmed }}>{q.issues} issue{q.issues !== 1 ? 's' : ''} · {fmtDate(q.computed_at)}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: sc, lineHeight: 1 }}>{q.score}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, color: trendDir === 'up' ? c.success : c.danger }}>{trendDir === 'up' ? '↗' : '↘'} 7d</span>
                    <Sparkline data={trend} color={sc} width={70} height={22} />
                  </div>
                </div>
              </div>
              <QualityBar label="Completeness"   value={q.completeness}   color={qColor(q.completeness)} />
              <QualityBar label="Freshness"       value={q.freshness}       color={qColor(q.freshness)} />
              <QualityBar label="Uniqueness"      value={q.uniqueness}      color={qColor(q.uniqueness)} />
              <QualityBar label="Type Conformity" value={q.type_conformity} color={qColor(q.type_conformity)} />
              {q.issues > 0 && (
                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 6, background: (q.issues > 5 ? c.danger : c.warning) + '12', border: `1px solid ${(q.issues > 5 ? c.danger : c.warning)}30` }}>
                  <span style={{ fontSize: 11, color: q.issues > 5 ? c.danger : c.warning, fontWeight: 600 }}>⚠ {q.issues} issue{q.issues !== 1 ? 's' : ''} detected</span>
                  <button style={{ fontSize: 11, color: c.accent, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Fix →</button>
                </div>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────

const TABS = ['Connectors', 'Pipelines', 'Catalog', 'Quality'] as const;
type Tab = typeof TABS[number];

export default function ClarixDataEngine() {
  const [activeTab, setActiveTab] = useState<Tab>('Connectors');
  const [sources,   setSources]   = useState<DataSource[]>(FB_SOURCES);
  const [pipelines, setPipelines] = useState<Pipeline[]>(FB_PIPELINES);
  const [catalog,   setCatalog]   = useState<Dataset[]>(FB_CATALOG);
  const [quality,   setQuality]   = useState<QualityScore[]>(FB_QUALITY);
  const [logsMap,   setLogsMap]   = useState<Record<string, string[]>>({});
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [loadingLogs, setLoadingLogs] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [showAddSource, setShowAddSource] = useState(false);
  const [showNewPipeline, setShowNewPipeline] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // Try to load from backend; silently fall back to embedded data
  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/sources`).then(r => r.json()).catch(() => null),
      fetch(`${API_BASE}/pipelines`).then(r => r.json()).catch(() => null),
      fetch(`${API_BASE}/catalog`).then(r => r.json()).catch(() => null),
      fetch(`${API_BASE}/quality`).then(r => r.json()).catch(() => null),
    ]).then(([s, p, cat, q]) => {
      if (s?.sources)   { setSources(s.sources);     setBackendOnline(true); }
      if (p?.pipelines)  setPipelines(p.pipelines);
      if (cat?.datasets) setCatalog(cat.datasets);
      if (q?.scores)     setQuality(q.scores);
    });
  }, []);

  async function handleSync(sourceId: string) {
    setSyncingId(sourceId);
    try {
      if (backendOnline) {
        await fetch(`${API_BASE}/sources/${sourceId}/sync`, { method: 'POST' });
      }
      setSources(prev => prev.map(s => s.id === sourceId ? { ...s, last_sync: new Date().toISOString(), status: 'connected' as SourceStatus } : s));
      showToast(`Sync triggered for ${sources.find(s => s.id === sourceId)?.name}`);
    } finally {
      setSyncingId(null);
    }
  }

  async function handleTest(sourceId: string) {
    setTestingId(sourceId);
    await new Promise(r => setTimeout(r, 900));
    const src = sources.find(s => s.id === sourceId);
    showToast(`${src?.name} — connection ${src?.status === 'connected' ? 'OK' : 'degraded'} (${src?.latency_ms ?? '?'}ms)`);
    setTestingId(null);
  }

  async function handleRun(pipelineId: string) {
    setLoadingLogs(pipelineId);
    setPipelines(prev => prev.map(p => p.id === pipelineId ? { ...p, status: 'running' as PipelineStatus } : p));

    // Simulate streaming log lines
    const pl = pipelines.find(p => p.id === pipelineId);
    const streamLines = [
      `[${new Date().toISOString()}] INFO  Pipeline '${pl?.name}' started`,
      `[${new Date().toISOString()}] INFO  Connecting to source: ${pl?.source_id}...`,
      `[${new Date().toISOString()}] INFO  Authentication OK`,
      `[${new Date().toISOString()}] INFO  Extracting schema...`,
      `[${new Date().toISOString()}] INFO  Fetching incremental delta (last 24h)...`,
      `[${new Date().toISOString()}] INFO  Applying Silver quality rules...`,
      `[${new Date().toISOString()}] INFO  Deduplication: 847 duplicates merged`,
      `[${new Date().toISOString()}] INFO  FX normalization: EUR/USD → CHF applied`,
      `[${new Date().toISOString()}] INFO  Writing to ${pl?.destination}...`,
      `[${new Date().toISOString()}] SUCCESS Pipeline completed — 14,500 rows processed in 12.4s`,
    ];

    setLogsMap(prev => ({ ...prev, [pipelineId]: [streamLines[0]] }));
    for (let i = 1; i < streamLines.length; i++) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
      setLogsMap(prev => ({ ...prev, [pipelineId]: [...(prev[pipelineId] ?? []), streamLines[i]] }));
    }

    setPipelines(prev => prev.map(p => p.id === pipelineId ? { ...p, status: 'idle', last_run: new Date().toISOString(), rows: 14500, duration_s: 12 } : p));
    showToast(`Pipeline completed — 14,500 rows • 12.4s`);
    setLoadingLogs(null);
  }

  function handleAddSource(src: DataSource) {
    setSources(prev => [...prev, src]);
    showToast(`✓ ${src.name} added ${src.status === 'connected' ? 'and connected' : '(not configured)'}`);
  }

  function handleCreatePipeline(pl: Pipeline) {
    setPipelines(prev => [...prev, pl]);
    showToast(`✓ Pipeline '${pl.name}' created · scheduled: ${pl.schedule}`);
  }

  function handleExport(datasetId: string, format: 'powerbi' | 'grafana' | 'csv') {
    const ds = catalog.find(d => d.id === datasetId);
    if (format === 'powerbi') showToast(`Power BI endpoint: ${API_BASE}/export/powerbi/${datasetId}`);
    if (format === 'grafana') showToast(`Grafana URL: ${API_BASE}/export/grafana/${datasetId}`);
    if (format === 'csv')     showToast(`Downloading ${ds?.name ?? datasetId}.csv…`);
  }

  return (
    <div style={{ padding: '0 0 40px', background: c.bg, minHeight: '100%', fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: c.text, display: 'flex', alignItems: 'center', gap: 10 }}>
            🗄️ Nexus Data Engine
            <span style={{ fontSize: 11, padding: '3px 10px', background: c.accent + '22', border: `1px solid ${c.accent}44`, color: c.accent, borderRadius: 20, fontWeight: 700 }}>BETA</span>
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: c.muted }}>Connectors · ETL Pipelines · Data Catalog · Quality Scoring · BI Export</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: backendOnline ? c.success : c.warning, display: 'inline-block', boxShadow: `0 0 8px ${backendOnline ? c.success : c.warning}` }} />
          <span style={{ color: c.muted }}>{backendOnline ? 'API Connected' : 'Simulation Mode'}</span>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${c.border}`, marginBottom: 24, gap: 2 }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: '10px 22px', fontSize: 13, fontWeight: activeTab === tab ? 700 : 400,
            border: 'none', background: 'none', cursor: 'pointer',
            color: activeTab === tab ? c.text : c.dimmed,
            borderBottom: activeTab === tab ? `2px solid ${c.accent}` : '2px solid transparent',
            marginBottom: -1, transition: 'all 0.15s',
          }}>{tab}</button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ animation: 'fadeIn 0.25s ease' }}>
        {activeTab === 'Connectors' && (
          <ConnectorsTab sources={sources} onSync={handleSync} onTest={handleTest} syncingId={syncingId} testingId={testingId} onAddSource={() => setShowAddSource(true)} />
        )}
        {activeTab === 'Pipelines' && (
          <PipelinesTab pipelines={pipelines} onRun={handleRun} logsMap={logsMap} loadingLogs={loadingLogs} onNewPipeline={() => setShowNewPipeline(true)} />
        )}
        {activeTab === 'Catalog' && (
          <CatalogTab catalog={catalog} onExport={handleExport} />
        )}
        {activeTab === 'Quality' && (
          <QualityTab quality={quality} />
        )}
      </div>

      {showAddSource && <AddSourceModal onClose={() => setShowAddSource(false)} onAdd={handleAddSource} />}
      {showNewPipeline && <NewPipelineModal sources={sources} onClose={() => setShowNewPipeline(false)} onCreate={handleCreatePipeline} />}
      {toast && <Toast msg={toast} />}
    </div>
  );
}
