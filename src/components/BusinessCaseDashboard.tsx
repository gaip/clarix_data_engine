import React, { useState } from 'react';

// ─── Tokens matching the rest of the Nexus Data Engine app ───────────────────
const t = {
  bg: '#0a0f1e',
  surface: 'rgba(255,255,255,0.03)',
  surfaceHover: 'rgba(255,255,255,0.06)',
  border: 'rgba(255,255,255,0.08)',
  borderAccent: 'rgba(59,130,246,0.4)',
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#a855f7',
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#475569',
};

const TABS = ['Cover', 'Core Data', 'Management Summary', 'Cost & Benefits', 'Delivery Risks'];

// ─── Reusable primitives ──────────────────────────────────────────────────────
const Card = ({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: '20px 24px', ...style }}>
    {children}
  </div>
);

const SectionHeader = ({ title }: { title: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
    <div style={{ width: 3, height: 18, background: t.primary, borderRadius: 2 }} />
    <span style={{ fontSize: 13, fontWeight: 700, color: t.textSecondary, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</span>
  </div>
);

const Badge = ({ text, color }: { text: string; color: string }) => (
  <span style={{ background: color + '20', border: `1px solid ${color}50`, color, borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600 }}>{text}</span>
);

const KPI = ({ label, value, trend, color = t.textPrimary }: { label: string; value: string; trend?: string; color?: string }) => (
  <Card>
    <div style={{ fontSize: 11, color: t.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 28, fontWeight: 800, color, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{value}</div>
    {trend && <div style={{ fontSize: 12, color: t.success, marginTop: 6 }}>{trend}</div>}
  </Card>
);

const Bar = ({ value, max, color }: { value: number; max: number; color: string }) => (
  <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 4, height: 8, width: '100%' }}>
    <div style={{ background: color, borderRadius: 4, height: 8, width: `${(value / max) * 100}%`, transition: 'width 0.7s cubic-bezier(.4,0,.2,1)' }} />
  </div>
);

const Table = ({ headers, rows }: { headers: string[]; rows: (string | number | React.ReactNode)[][] }) => (
  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
    <thead>
      <tr>
        {headers.map(h => (
          <th key={h} style={{ padding: '10px 14px', borderBottom: `1px solid ${t.border}`, color: t.textMuted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, textAlign: typeof h === 'string' && ['2026','2027','2028','2029','2030','Total'].includes(h) ? 'right' : 'left' }}>{h}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row, i) => (
        <tr key={i} style={{ borderBottom: `1px solid ${t.border}`, transition: 'background 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.background = t.surfaceHover)}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
          {row.map((cell, j) => (
            <td key={j} style={{ padding: '11px 14px', color: t.textPrimary, textAlign: typeof cell === 'number' ? 'right' : 'left' }}>
              {typeof cell === 'number' ? cell.toLocaleString() : cell}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

// ─── Dummy data ───────────────────────────────────────────────────────────────
const cashflow = [
  { year: 2026, inflow: 400,  outflow: 2900, net: -2500, cum: -2500 },
  { year: 2027, inflow: 2200, outflow: 2500, net:  -300, cum: -2800 },
  { year: 2028, inflow: 7800, outflow: 1400, net:  6400, cum:  3600 },
  { year: 2029, inflow: 16000,outflow: 1200, net: 14800, cum: 18400 },
  { year: 2030, inflow: 28500,outflow: 1500, net: 27000, cum: 45400 },
];

const costs = [
  ['People (Eng, Data, QA)',   'Capitalizable effort',      1800, 2400, 1600,  900,  600,  7300],
  ['Security & Compliance',    'Architecture build',          120,  180,  100,   70,   50,   520],
  ['External Engineering',     'Specialists / Architecture',  300,  450,  200,  100,    0,  1050],
  ['Dev Tooling (CI/CD)',       'Platform build',               80,  150,  100,   60,   40,   430],
  ['Cloud Runtime (OPEX)',      'Nodes, storage, network',     400, 1200, 2800, 4500, 6200, 15100],
  ['Kubernetes Control Plane',  'EKS/managed K8s',              60,   80,   80,   80,   80,   380],
  ['Event Streaming (Kafka)',   'Connectors',                   50,  200,  350,  500,  800,  1900],
  ['Observability',             'Metrics, tracing, APM',        40,  180,  350,  600,  900,  2070],
  ['Administrative Costs',      'Admin, marketing, travel',    120,  280,  500,  700,  900,  2500],
];

const RISKS = [
  { score: 'A', prob: 'High',   impact: 'High',   desc: 'Scope Creep from Business Units',      mit: 'Change control board; phase-gated delivery with executive sign-off.' },
  { score: 'B', prob: 'Medium', impact: 'High',   desc: 'Legacy ERP API Rate Limits',           mit: 'Adaptive throttling + Azure Service Bus message queues.' },
  { score: 'B', prob: 'High',   impact: 'Medium', desc: 'Data Quality Anomalies in Source Systems', mit: 'MDM validation rules applied in Bronze→Silver layer.' },
  { score: 'C', prob: 'Medium', impact: 'Medium', desc: 'Cloud Cost Overrun (Azure)',            mit: 'Monthly FinOps review; alerts at 80% spend threshold.' },
  { score: 'C', prob: 'Low',    impact: 'High',   desc: 'Key Talent Attrition',                 mit: 'Knowledge documentation + cross-training from Sprint 1.' },
  { score: 'C', prob: 'Low',    impact: 'High',   desc: 'Regulatory / GDPR Compliance',         mit: 'Privacy-by-design; PII tagging via Azure Purview.' },
];

const SCORE_COL: Record<string, string> = { A: t.danger, B: t.warning, C: t.success };
const LEVEL_COL: Record<string, string> = { High: t.danger, Medium: t.warning, Low: t.success };

// ─── Tab content ──────────────────────────────────────────────────────────────
function Cover() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      {/* Hero */}
      <div style={{ gridColumn: '1/-1', background: 'linear-gradient(135deg, rgba(30,58,138,0.6) 0%, rgba(59,130,246,0.2) 100%)', border: `1px solid ${t.borderAccent}`, borderRadius: 12, padding: '32px 40px', backdropFilter: 'blur(10px)' }}>
        <div style={{ fontSize: 11, color: t.primary, letterSpacing: 2, marginBottom: 8, textTransform: 'uppercase' }}>Enterprise Data Platform · Confidential</div>
        <h2 style={{ margin: '0 0 8px', fontSize: 26, fontWeight: 800, color: t.textPrimary }}>Business Case — Digital Data Transformation</h2>
        <div style={{ color: t.textSecondary, fontSize: 14 }}>Version 0.12 · May 2026 · All data simulated for demonstration purposes</div>
      </div>

      <Card>
        <SectionHeader title="Program Details / Governance" />
        {[['Driver', 'Business Transformation'], ['Investment Type', 'Strategic CapEx / OpEx'], ['Timeframe', '01.01.2026 – 31.12.2030'], ['Prepared By', 'Enterprise Architecture'], ['Executive Sponsor', 'Chief Information Officer'], ['Status', <Badge text="Under Review" color={t.warning} />]].map(([k, v]) => (
          <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${t.border}`, fontSize: 13 }}>
            <span style={{ color: t.textSecondary }}>{k as string}</span>
            <span style={{ color: t.textPrimary, fontWeight: 600 }}>{v as React.ReactNode}</span>
          </div>
        ))}
      </Card>

      <Card>
        <SectionHeader title="Key Evaluation Figures" />
        {[['Overall Delivery Risk', 'Medium', t.warning], ['Strategic Alignment', 'Very High', t.success], ['Overall NPV', 'CHF 45.4M', t.success], ['Payback Period', '3.5 Years', t.textPrimary], ['Discount Rate', '10%', t.textPrimary], ['IRR', '85%', t.success]].map(([k, v, c]) => (
          <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${t.border}`, fontSize: 13 }}>
            <span style={{ color: t.textSecondary }}>{k as string}</span>
            <span style={{ color: c as string, fontWeight: 700 }}>{v as string}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

function CoreData() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Card>
        <SectionHeader title="Strategic Objectives" />
        <ul style={{ margin: 0, paddingLeft: 18, color: t.textSecondary, fontSize: 13, lineHeight: 2.2 }}>
          {['Unify 6 legacy ERP data silos into one governed Azure data lake', 'Enable real-time AI analytics across 7 regional subsidiaries', 'Reduce manual data reconciliation effort by ≥ 80%', 'Deliver certified Golden Records for Finance, Sales & Ops', 'Self-service BI through Azure Fabric / Power BI integration'].map(s => (
            <li key={s}><span style={{ color: t.textPrimary }}>{s}</span></li>
          ))}
        </ul>
      </Card>
      <Card>
        <SectionHeader title="Program Scope & Architecture" />
        {[['Regions', 'EMEA · North America · APAC'], ['Source ERP Systems', 'Dynamics BC, Navision, Abacus, SAP S/4, Gestimum'], ['Data Layers', 'Bronze → Silver → Gold (Medallion)'], ['Cloud Provider', 'Azure (Switzerland North)'], ['Architecture', 'Microservices + Event Streaming (Kafka)'], ['Security', 'GDPR · ISO 27001 · Zero-Trust · Entra ID']].map(([k, v]) => (
          <div key={k as string} style={{ display: 'flex', gap: 12, padding: '8px 0', borderBottom: `1px solid ${t.border}`, fontSize: 13 }}>
            <span style={{ color: t.textMuted, minWidth: 150 }}>{k}</span>
            <span style={{ color: t.textPrimary, fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </Card>
      <div style={{ gridColumn: '1/-1', display: 'flex', gap: 12 }}>
        <KPI label="Total Revenue (5Y Sim.)" value="CHF 54.9M" trend="↑ +12% CAGR" color={t.success} />
        <KPI label="Total Delivery Cost" value="CHF 9.5M" trend="CapEx Phase 1-2" />
        <KPI label="Net Cost/Benefit (5Y)" value="CHF 45.4M" trend="Cumulative" color={t.success} />
        <KPI label="NPV @ 10%" value="CHF 38.2M" color={t.success} />
        <KPI label="IRR" value="85%" color={t.success} />
        <KPI label="Payback Period" value="3.5 yrs" />
      </div>
    </div>
  );
}

function ManagementSummary() {
  const cfRows = cashflow.map(r => [
    <span style={{ color: t.textPrimary, fontWeight: 700 }}>{r.year}</span>,
    <span style={{ color: t.success }}>{r.inflow.toLocaleString()}</span>,
    <span style={{ color: t.danger }}>({r.outflow.toLocaleString()})</span>,
    <span style={{ fontWeight: 700, color: r.net >= 0 ? t.success : t.danger }}>{r.net >= 0 ? r.net.toLocaleString() : `(${Math.abs(r.net).toLocaleString()})`}</span>,
    <span style={{ fontWeight: 700, color: r.cum >= 0 ? t.success : t.danger }}>{r.cum >= 0 ? r.cum.toLocaleString() : `(${Math.abs(r.cum).toLocaleString()})`}</span>,
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <KPI label="NPV" value="CHF 45.4M" color={t.success} />
        <KPI label="IRR" value="85%" color={t.success} />
        <KPI label="Payback" value="3.5 yrs" />
        <KPI label="Delivery Risk" value="Medium" color={t.warning} />
        <KPI label="Strategic Fit" value="Very High" color={t.success} />
      </div>

      <Card>
        <SectionHeader title="Cashflow 2026–2030 (CHF '000 · Simulation)" />
        <Table headers={['Year', 'Cash Inflow', 'Cash Outflow', 'Net Cashflow', 'Cumul. Net']} rows={cfRows} />
      </Card>

      <Card>
        <SectionHeader title="Revenue by Business Area (Simulated)" />
        {[['ERP Data Consolidation', 45, t.primary], ['Analytics & BI Services', 28, t.success], ['AI/ML Inference Revenue', 15, t.warning], ['Compliance & Audit Savings', 12, t.purple]].map(([name, val, color]) => (
          <div key={name as string} style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: t.textPrimary }}>
              <span>{name as string}</span><span style={{ fontWeight: 700 }}>{val as number}%</span>
            </div>
            <Bar value={val as number} max={100} color={color as string} />
          </div>
        ))}
      </Card>
    </div>
  );
}

function CostAndBenefits() {
  const costRows = costs.map(r => [r[0], <span style={{ color: t.textMuted }}>{r[1]}</span>, r[2], r[3], r[4], r[5], r[6], <span style={{ fontWeight: 700, color: t.textPrimary }}>{(r[7] as number).toLocaleString()}</span>]);
  const benefitRows = [
    ['Data Platform Revenue', <span style={{ color: t.textMuted }}>BI/Analytics SaaS</span>, <span style={{color:t.success}}>400</span>, <span style={{color:t.success}}>2,200</span>, <span style={{color:t.success}}>7,800</span>, <span style={{color:t.success}}>16,000</span>, <span style={{color:t.success}}>28,500</span>, <span style={{fontWeight:700,color:t.success}}>54,900</span>],
    ['Manual Effort Savings',  <span style={{ color: t.textMuted }}>FTE reduction</span>,    <span style={{color:t.success}}>0</span>,   <span style={{color:t.success}}>400</span>,   <span style={{color:t.success}}>900</span>,   <span style={{color:t.success}}>1,500</span>,  <span style={{color:t.success}}>2,200</span>,  <span style={{fontWeight:700,color:t.success}}>5,000</span>],
    ['Compliance Savings',     <span style={{ color: t.textMuted }}>Audit & reporting</span>, <span style={{color:t.success}}>0</span>,   <span style={{color:t.success}}>100</span>,   <span style={{color:t.success}}>200</span>,   <span style={{color:t.success}}>400</span>,    <span style={{color:t.success}}>600</span>,    <span style={{fontWeight:700,color:t.success}}>1,300</span>],
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <SectionHeader title="Project Delivery Cost (CHF '000 · Simulation)" />
        <Table headers={['Cost Category', 'Sub-Category', '2026', '2027', '2028', '2029', '2030', 'Total']} rows={costRows} />
        <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(59,130,246,0.1)', border: `1px solid ${t.borderAccent}`, borderRadius: 6, display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
          <span style={{ color: t.textSecondary }}>Subtotal Delivery Cost</span>
          {[2830, 4840, 5730, 7010, 8670].map((v, i) => <span key={i} style={{ color: t.textPrimary }}>{v.toLocaleString()}</span>)}
          <span style={{ color: t.danger }}>29,080</span>
        </div>
      </Card>
      <Card>
        <SectionHeader title="Benefits (CHF '000 · Simulation)" />
        <Table headers={['Benefit Category', 'Sub-Category', '2026', '2027', '2028', '2029', '2030', 'Total']} rows={benefitRows} />
        <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(16,185,129,0.1)', border: `1px solid ${t.success}40`, borderRadius: 6, display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
          <span style={{ color: t.textSecondary }}>Net Cost / Benefit</span>
          {[-2430, -2640, 2970, 10890, 22630].map((v, i) => <span key={i} style={{ color: v >= 0 ? t.success : t.danger }}>{v >= 0 ? v.toLocaleString() : `(${Math.abs(v).toLocaleString()})`}</span>)}
          <span style={{ color: t.success }}>31,420</span>
        </div>
      </Card>
    </div>
  );
}

function DeliveryRisks() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <KPI label="Critical Risks (A)" value="1" color={t.danger} />
        <KPI label="Major Risks (B)" value="2" color={t.warning} />
        <KPI label="Minor Risks (C)" value="3" color={t.success} />
        <KPI label="Overall Rating" value="Medium" color={t.warning} />
      </div>
      <Card>
        <SectionHeader title="Delivery Risk Register" />
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {['Score', 'Risk Description', 'Probability', 'Impact', 'Mitigation Strategy'].map(h => (
                <th key={h} style={{ padding: '9px 14px', borderBottom: `1px solid ${t.border}`, color: t.textMuted, fontWeight: 600, fontSize: 11, textTransform: 'uppercase', textAlign: 'left', letterSpacing: 0.8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RISKS.map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${t.border}`, transition: 'background 0.15s', cursor: 'default' }}
                onMouseEnter={e => (e.currentTarget.style.background = t.surfaceHover)}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: SCORE_COL[r.score], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, color: '#fff' }}>{r.score}</div>
                </td>
                <td style={{ padding: '12px 14px', color: t.textPrimary, fontWeight: 600 }}>{r.desc}</td>
                <td style={{ padding: '12px 14px' }}><Badge text={r.prob} color={LEVEL_COL[r.prob]} /></td>
                <td style={{ padding: '12px 14px' }}><Badge text={r.impact} color={LEVEL_COL[r.impact]} /></td>
                <td style={{ padding: '12px 14px', color: t.textSecondary, fontSize: 12, lineHeight: 1.5 }}>{r.mit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        {[['🔴 Critical (A)', 'Requires immediate executive escalation and dedicated mitigation sprint.', t.danger],
          ['🟡 Major (B)', 'Active mitigation plan in place; tracked weekly in risk register.', t.warning],
          ['🟢 Minor (C)', 'Monitored quarterly; owner assigned for contingency planning.', t.success],
        ].map(([title, desc, color]) => (
          <div key={title as string} style={{ background: (color as string) + '15', border: `1px solid ${(color as string)}30`, borderRadius: 10, padding: 16 }}>
            <div style={{ fontWeight: 700, color: color as string, marginBottom: 8 }}>{title as string}</div>
            <div style={{ fontSize: 13, color: t.textSecondary, lineHeight: 1.6 }}>{desc as string}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function BusinessCaseDashboard() {
  const [tab, setTab] = useState('Cover');
  const content: Record<string, React.ReactNode> = {
    'Cover': <Cover />,
    'Core Data': <CoreData />,
    'Management Summary': <ManagementSummary />,
    'Cost & Benefits': <CostAndBenefits />,
    'Delivery Risks': <DeliveryRisks />,
  };

  return (
    <div style={{ padding: 24, background: t.bg, minHeight: '100vh', fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: t.textPrimary }}>Business Case <span style={{ color: t.textMuted, fontWeight: 400 }}>— Enterprise Platform (Demo)</span></h1>
        <div style={{ fontSize: 12, color: t.textMuted, marginTop: 4 }}>All data is simulated. No real client data is displayed.</div>
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${t.border}`, marginBottom: 24, gap: 2 }}>
        {TABS.map(t_ => (
          <button key={t_} onClick={() => setTab(t_)} style={{
            padding: '10px 20px', fontSize: 13, fontWeight: tab === t_ ? 700 : 400,
            border: 'none', background: 'none', cursor: 'pointer',
            color: tab === t_ ? t.textPrimary : t.textMuted,
            borderBottom: tab === t_ ? `2px solid ${t.warning}` : '2px solid transparent',
            marginBottom: -1, transition: 'all 0.15s',
          }}>{t_}</button>
        ))}
      </div>

      <div style={{ animation: 'fadeIn 0.25s ease' }}>
        {content[tab]}
      </div>
    </div>
  );
}
