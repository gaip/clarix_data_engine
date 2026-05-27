/**
 * MDMStudio.tsx — Interactive Master Data Management Studio
 *
 * The crown jewel of the ClarixDataEngine POC.
 * Three panels: Source Records | Rule Editor | Golden Record Output
 * Everything updates in real-time as the user adjusts matching thresholds
 * and survivorship rules.
 */
import { useState, useMemo, useCallback } from 'react';
import {
  runMDMPipeline,
  DEFAULT_CONFIG,
  computeClusterSimilarity,
  type MatchConfig,
  type GoldenRecord,
  type EngineResult,
} from '../data/mdmEngine';
import {
  type FieldName,
  FIELD_META,
  SOURCE_SYSTEMS,
  MATCH_CLUSTERS,
} from '../data/mockDACHData';

// ─── Design tokens ──────────────────────────────────────────────────────────

const T = {
  bg:       '#0a0f1e',
  surface:  'rgba(255,255,255,0.03)',
  card:     'rgba(255,255,255,0.04)',
  border:   'rgba(255,255,255,0.07)',
  text:     '#f8fafc',
  muted:    '#94a3b8',
  dimmed:   '#475569',
  accent:   '#3b82f6',
  gold:     '#fbbf24',
  goldDim:  'rgba(251,191,36,0.12)',
  bronze:   '#f87171',
  bronzeDim:'rgba(248,113,113,0.12)',
  silver:   '#60a5fa',
  silverDim:'rgba(96,165,250,0.12)',
  success:  '#34d399',
  warning:  '#fbbf24',
  danger:   '#f87171',
  purple:   '#a78bfa',
};

// ─── Shared UI atoms ────────────────────────────────────────────────────────

function Badge({ label, color, bg }: { label: string; color: string; bg?: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700,
      letterSpacing: 0.5,
      background: bg ?? color + '18',
      border: `1px solid ${color}33`,
      color,
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color }} />
      {label.toUpperCase()}
    </span>
  );
}

function KPICard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{
      background: T.card, border: `1px solid ${T.border}`, borderRadius: 12,
      padding: '16px 18px', flex: 1, minWidth: 140,
    }}>
      <div style={{ fontSize: 10, color: T.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: color ?? T.text, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function ConfidenceBar({ value, width = 60 }: { value: number; width?: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 85 ? T.success : pct >= 60 ? T.warning : T.danger;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width, height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: 3,
          background: color,
          transition: 'width 0.5s cubic-bezier(.4,0,.2,1)',
          boxShadow: `0 0 6px ${color}44`,
        }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 28, textAlign: 'right' }}>{pct}%</span>
    </div>
  );
}

function SectionHeader({ icon, title, sub, right }: { icon: string; title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
      <div>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: T.text, fontWeight: 700 }}>
          <span>{icon}</span>{title}
        </h3>
        {sub && <p style={{ margin: '3px 0 0', fontSize: 12, color: T.muted }}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

// ─── Source Record Table ────────────────────────────────────────────────────

function SourceRecordsPanel({ clusters, selectedCluster, onSelectCluster }: {
  clusters: typeof MATCH_CLUSTERS;
  selectedCluster: string | null;
  onSelectCluster: (id: string) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionHeader
        icon="🔶"
        title="Bronze / Silver — Source Records"
        sub={`${clusters.reduce((s, c) => s + c.records.length, 0)} records from ${SOURCE_SYSTEMS.length} ERPs`}
      />
      {clusters.map(cluster => {
        const isSelected = selectedCluster === cluster.cluster_id;
        return (
          <div
            key={cluster.cluster_id}
            onClick={() => onSelectCluster(cluster.cluster_id)}
            style={{
              background: isSelected ? 'rgba(59,130,246,0.08)' : T.card,
              border: `1px solid ${isSelected ? T.accent + '55' : T.border}`,
              borderRadius: 10, padding: '12px 14px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{cluster.label}</span>
              <Badge label={`${cluster.records.length} sources`} color={T.accent} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {cluster.records.map(r => {
                const sys = SOURCE_SYSTEMS.find(s => s.id === r.source_system);
                return (
                  <span key={r.id} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '3px 8px', borderRadius: 6, fontSize: 10,
                    background: (sys?.color ?? '#666') + '15',
                    border: `1px solid ${(sys?.color ?? '#666')}30`,
                    color: sys?.color ?? T.muted,
                    fontWeight: 600,
                  }}>
                    {r.source_icon} {r.id}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Cluster Detail: side-by-side field comparison ──────────────────────────

function ClusterDetail({ cluster, matchScores }: {
  cluster: typeof MATCH_CLUSTERS[0];
  matchScores: { pair: string; score: number }[];
}) {
  const fields: FieldName[] = ['company_name', 'street', 'postal_code', 'city', 'country', 'vat_id', 'revenue', 'currency', 'contact_email', 'phone'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionHeader
        icon="🔍"
        title={`Cluster: ${cluster.label}`}
        sub={`${cluster.records.length} source records — showing field-by-field comparison`}
      />

      {/* Match scores */}
      {matchScores.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
          {matchScores.map(ms => {
            const pct = Math.round(ms.score * 100);
            const col = pct >= 80 ? T.success : pct >= 60 ? T.warning : T.danger;
            return (
              <span key={ms.pair} style={{
                padding: '4px 10px', borderRadius: 6, fontSize: 10, fontWeight: 600,
                background: col + '15', border: `1px solid ${col}30`, color: col,
              }}>
                {ms.pair}: {pct}%
              </span>
            );
          })}
        </div>
      )}

      {/* Comparison table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: 100 }}>Field</th>
              {cluster.records.map(r => {
                const sys = SOURCE_SYSTEMS.find(s => s.id === r.source_system);
                return (
                  <th key={r.id} style={{ ...thStyle }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span>{r.source_icon}</span>
                      <span style={{ color: sys?.color ?? T.muted }}>{r.id}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {fields.map(field => (
              <tr key={field}>
                <td style={{ ...tdStyle, color: T.muted, fontWeight: 600, fontSize: 11 }}>
                  {FIELD_META[field].label}
                </td>
                {cluster.records.map(r => {
                  const val = r.fields[field];
                  const isEmpty = val == null || val === '';
                  return (
                    <td key={r.id} style={{
                      ...tdStyle,
                      color: isEmpty ? T.danger : T.text,
                      fontStyle: isEmpty ? 'italic' : 'normal',
                      opacity: isEmpty ? 0.5 : 1,
                    }}>
                      {isEmpty ? '— missing —' : (
                        field === 'revenue' ? `${Number(val).toLocaleString()}` : String(val)
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '8px 10px', borderBottom: `1px solid ${T.border}`, color: T.dimmed,
  fontWeight: 600, fontSize: 10, textTransform: 'uppercase', textAlign: 'left',
  letterSpacing: 0.5, whiteSpace: 'nowrap',
};
const tdStyle: React.CSSProperties = {
  padding: '7px 10px', borderBottom: `1px solid ${T.border}`,
  fontFamily: 'monospace', fontSize: 11.5, verticalAlign: 'top',
};

// ─── Rule Editor Panel ──────────────────────────────────────────────────────

function RuleEditorPanel({ config, onChange }: {
  config: MatchConfig;
  onChange: (config: MatchConfig) => void;
}) {
  const handleThreshold = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...config, threshold: parseFloat(e.target.value) });
  }, [config, onChange]);

  const handleSurvivorChange = useCallback((field: FieldName, strategy: string) => {
    const newSurv = config.survivorship.map(r =>
      r.field === field ? { ...r, strategy } : r
    );
    onChange({ ...config, survivorship: newSurv });
  }, [config, onChange]);

  const thresholdPct = Math.round(config.threshold * 100);
  const thresholdColor = thresholdPct >= 75 ? T.success : thresholdPct >= 50 ? T.warning : T.danger;

  const strategies = [
    { value: 'most_complete', label: '✨ Most Complete' },
    { value: 'most_recent',   label: '🕐 Most Recent' },
    ...SOURCE_SYSTEMS.map(s => ({ value: s.id, label: `${s.icon} ${s.name}` })),
  ];

  const fieldGroups: { label: string; fields: FieldName[] }[] = [
    { label: 'Identity', fields: ['company_name', 'vat_id'] },
    { label: 'Address',  fields: ['street', 'postal_code', 'city', 'country'] },
    { label: 'Financial',fields: ['revenue', 'currency'] },
    { label: 'Contact',  fields: ['contact_email', 'phone'] },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SectionHeader
        icon="⚙️"
        title="Rule Engine"
        sub="Adjust matching threshold and survivorship rules — output updates in real-time"
      />

      {/* ── Match Threshold Slider ── */}
      <div style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 12,
        padding: '16px 18px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.text }}>
            🎯 Match Confidence Threshold
          </span>
          <span style={{
            fontSize: 18, fontWeight: 800, color: thresholdColor,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {thresholdPct}%
          </span>
        </div>
        <input
          type="range"
          min={0} max={100} step={1}
          value={thresholdPct}
          onChange={handleThreshold}
          style={{
            width: '100%', height: 6, appearance: 'none', WebkitAppearance: 'none',
            background: `linear-gradient(to right, ${T.success} 0%, ${T.warning} 50%, ${T.danger} 100%)`,
            borderRadius: 3, outline: 'none', cursor: 'pointer',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: T.dimmed, marginTop: 4 }}>
          <span>← More merges (aggressive)</span>
          <span>More splits (strict) →</span>
        </div>
      </div>

      {/* ── Survivorship Rules ── */}
      <div style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 12,
        padding: '16px 18px',
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 12 }}>
          👑 Survivorship — Which source wins per field?
        </div>
        {fieldGroups.map(group => (
          <div key={group.label} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, color: T.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, fontWeight: 600 }}>
              {group.label}
            </div>
            {group.fields.map(field => {
              const currentRule = config.survivorship.find(r => r.field === field);
              return (
                <div key={field} style={{
                  display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6,
                }}>
                  <span style={{ fontSize: 11, color: T.muted, width: 95, flexShrink: 0 }}>
                    {FIELD_META[field].label}
                  </span>
                  <select
                    value={currentRule?.strategy ?? 'most_complete'}
                    onChange={e => handleSurvivorChange(field, e.target.value)}
                    style={{
                      flex: 1, padding: '5px 8px', borderRadius: 6,
                      background: 'rgba(0,0,0,0.3)', border: `1px solid ${T.border}`,
                      color: T.text, fontSize: 11, outline: 'none', cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {strategies.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Golden Record Output Panel ─────────────────────────────────────────────

function GoldenRecordPanel({ record }: { record: GoldenRecord }) {
  const fields: FieldName[] = [
    'company_name', 'street', 'postal_code', 'city', 'country',
    'vat_id', 'revenue', 'currency', 'contact_email', 'phone'
  ];

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(251,191,36,0.06) 0%, rgba(251,191,36,0.02) 100%)',
      border: `1px solid rgba(251,191,36,0.2)`,
      borderRadius: 14, padding: '18px 20px',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Decorative glow */}
      <div style={{
        position: 'absolute', top: -30, right: -30, width: 120, height: 120,
        background: T.gold, filter: 'blur(80px)', opacity: 0.08, borderRadius: '50%',
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>🏆</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: T.gold }}>
                {record.entity_id}
              </div>
              <div style={{ fontSize: 11, color: T.muted }}>
                Golden Record · {record.source_count} sources merged
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.success }}>
              {Math.round(record.overall_confidence * 100)}%
            </div>
            <div style={{ fontSize: 9, color: T.dimmed, textTransform: 'uppercase' }}>Confidence</div>
          </div>
        </div>

        {/* Revenue callout */}
        <div style={{
          background: 'rgba(52,211,153,0.08)', border: `1px solid rgba(52,211,153,0.2)`,
          borderRadius: 10, padding: '10px 14px', marginBottom: 14,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 10, color: T.dimmed, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
              Total Consolidated Revenue
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: T.success, marginTop: 2 }}>
              CHF {record.total_revenue_chf.toLocaleString()}
            </div>
          </div>
          <div style={{ fontSize: 10, color: T.muted, textAlign: 'right' }}>
            Summed from<br/>{record.source_count} ERPs<br/>FX-normalised
          </div>
        </div>

        {/* Field-by-field output */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {fields.map(field => {
            const fv = record.fields[field];
            const sys = SOURCE_SYSTEMS.find(s => s.id === fv.source);
            const isEmpty = fv.value == null || fv.value === '';

            return (
              <div key={field} style={{
                display: 'grid', gridTemplateColumns: '90px 1fr 60px 80px',
                alignItems: 'center', gap: 6,
                padding: '5px 8px', borderRadius: 6,
                background: isEmpty ? 'rgba(248,113,113,0.06)' : 'rgba(255,255,255,0.02)',
              }}>
                <span style={{ fontSize: 10, color: T.dimmed, fontWeight: 600 }}>
                  {FIELD_META[field].label}
                </span>
                <span style={{
                  fontSize: 12, color: isEmpty ? T.danger : T.text,
                  fontWeight: isEmpty ? 400 : 600,
                  fontStyle: isEmpty ? 'italic' : 'normal',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {isEmpty ? '— missing —' : (
                    field === 'revenue'
                      ? Number(fv.value).toLocaleString()
                      : String(fv.value)
                  )}
                </span>
                <ConfidenceBar value={fv.confidence} width={40} />
                <span style={{
                  fontSize: 9, color: sys?.color ?? T.dimmed, fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: 3,
                }}>
                  {sys ? `${sys.icon} ${sys.name.split(' ')[0]}` : fv.source}
                </span>
              </div>
            );
          })}
        </div>

        {/* Source systems chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
          {record.source_systems.map((sId, i) => {
            const sys = SOURCE_SYSTEMS.find(s => s.id === sId);
            return (
              <span key={i} style={{
                padding: '2px 7px', borderRadius: 5, fontSize: 9, fontWeight: 600,
                background: (sys?.color ?? '#666') + '15',
                border: `1px solid ${(sys?.color ?? '#666')}30`,
                color: sys?.color ?? T.muted,
              }}>
                {sys?.icon} {sys?.name ?? sId}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Main MDM Studio Component ──────────────────────────────────────────────

export default function MDMStudio() {
  const [config, setConfig] = useState<MatchConfig>(DEFAULT_CONFIG);
  const [selectedCluster, setSelectedCluster] = useState<string | null>('CL-001');

  // Run the engine every time config changes — instant feedback
  const result: EngineResult = useMemo(() => runMDMPipeline(config), [config]);

  // Find the selected cluster detail
  const selectedClusterData = useMemo(() => {
    return MATCH_CLUSTERS.find(c => c.cluster_id === selectedCluster);
  }, [selectedCluster]);

  // Find the corresponding golden record(s) for the selected cluster
  const selectedGoldenRecords = useMemo(() => {
    if (!selectedCluster) return [];
    return result.golden_records.filter(g =>
      g.cluster_id === selectedCluster || g.cluster_id.startsWith(selectedCluster + '-')
    );
  }, [selectedCluster, result]);

  // Match scores for the selected cluster
  const selectedMatchScores = useMemo(() => {
    if (!selectedClusterData) return [];
    return computeClusterSimilarity(selectedClusterData.records);
  }, [selectedClusterData]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 20,
      animation: 'fadeIn 0.4s ease-out',
    }}>
      {/* Title bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{
            margin: 0, fontSize: 20, fontWeight: 800, color: T.text,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%',
              background: T.gold, boxShadow: `0 0 12px ${T.gold}88`,
            }} />
            MDM Studio
            <span style={{
              fontSize: 10, padding: '2px 8px', borderRadius: 10,
              background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)',
              color: T.purple, fontWeight: 700,
            }}>INTERACTIVE POC</span>
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: T.muted }}>
            Tune matching rules and survivorship in real-time — see the Golden Record adapt instantly
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Badge label="Bronze" color={T.bronze} />
          <span style={{ color: T.dimmed, fontSize: 14 }}>→</span>
          <Badge label="Silver" color={T.silver} />
          <span style={{ color: T.dimmed, fontSize: 14 }}>→</span>
          <Badge label="Gold" color={T.gold} />
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'flex', gap: 12 }}>
        <KPICard label="Source Records" value={result.total_source_records} sub="Across 5 ERPs" color={T.bronze} />
        <KPICard label="Golden Records" value={result.total_clusters} sub={`Merge ratio: ${result.merge_ratio}%`} color={T.gold} />
        <KPICard label="Avg Confidence" value={`${Math.round(result.avg_confidence * 100)}%`} sub="Weighted score" color={T.success} />
        <KPICard label="Revenue (CHF)" value={`${(result.golden_records.reduce((s, g) => s + g.total_revenue_chf, 0) / 1_000_000).toFixed(1)}M`} sub="FX-consolidated" color={T.accent} />
      </div>

      {/* Main 3-panel layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 340px', gap: 16 }}>

        {/* LEFT: Source clusters */}
        <div style={{
          background: T.surface, border: `1px solid ${T.border}`,
          borderRadius: 14, padding: 16, maxHeight: 680, overflowY: 'auto',
        }}>
          <SourceRecordsPanel
            clusters={MATCH_CLUSTERS}
            selectedCluster={selectedCluster}
            onSelectCluster={setSelectedCluster}
          />
        </div>

        {/* CENTER: Cluster detail + Rule editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Cluster detail */}
          {selectedClusterData && (
            <div style={{
              background: T.surface, border: `1px solid ${T.border}`,
              borderRadius: 14, padding: 16,
            }}>
              <ClusterDetail
                cluster={selectedClusterData}
                matchScores={selectedMatchScores}
              />
            </div>
          )}

          {/* Rule editor */}
          <div style={{
            background: T.surface, border: `1px solid ${T.border}`,
            borderRadius: 14, padding: 16,
          }}>
            <RuleEditorPanel config={config} onChange={setConfig} />
          </div>
        </div>

        {/* RIGHT: Golden Records output */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 12,
          maxHeight: 680, overflowY: 'auto',
        }}>
          <SectionHeader
            icon="🏆"
            title="Golden Record Output"
            sub={`${selectedGoldenRecords.length} record${selectedGoldenRecords.length !== 1 ? 's' : ''} from selected cluster`}
          />
          {selectedGoldenRecords.length === 0 && (
            <div style={{
              textAlign: 'center', padding: '40px 20px', color: T.dimmed,
              fontSize: 13,
            }}>
              Select a cluster to see its Golden Record
            </div>
          )}
          {selectedGoldenRecords.map(gr => (
            <GoldenRecordPanel key={gr.entity_id} record={gr} />
          ))}

          {/* All golden records summary */}
          <div style={{
            background: T.card, border: `1px solid ${T.border}`,
            borderRadius: 12, padding: '12px 14px', marginTop: 4,
          }}>
            <div style={{ fontSize: 10, color: T.dimmed, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>
              All Golden Records ({result.golden_records.length})
            </div>
            {result.golden_records.map(gr => (
              <div
                key={gr.entity_id}
                onClick={() => {
                  const origCluster = MATCH_CLUSTERS.find(c => gr.cluster_id.startsWith(c.cluster_id));
                  if (origCluster) setSelectedCluster(origCluster.cluster_id);
                }}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '6px 8px', borderRadius: 6, cursor: 'pointer', fontSize: 11,
                  marginBottom: 3,
                  background: gr.cluster_id.startsWith(selectedCluster ?? '') ? 'rgba(59,130,246,0.08)' : 'transparent',
                }}
              >
                <span style={{ color: T.text, fontWeight: 600 }}>{gr.cluster_label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: T.muted }}>{gr.source_count}src</span>
                  <ConfidenceBar value={gr.overall_confidence} width={30} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
