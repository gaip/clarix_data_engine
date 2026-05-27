import { useState, useMemo, useCallback, useEffect } from 'react';
import { ReactFlow, Background, Controls, applyNodeChanges, applyEdgeChanges, addEdge, Node, Edge, OnNodesChange, OnEdgesChange, OnConnect } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import rawData from './data/rawSources.json';
import { processRawDataToGoldenRecords } from './data/mdmEngine';
import BusinessCaseDashboard from './components/BusinessCaseDashboard';
import NexusDataEngine from './components/NexusDataEngine';
import EKZDashboard, { EKZ_TABS } from './EKZDashboard';

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'default',
    position: { x: 50, y: 100 },
    data: { label: '🔌 SAP OData Extractor' },
    style: { background: 'rgba(30,40,50,0.9)', color: '#fff', border: '1px solid #3b82f6', borderRadius: '8px', padding: '15px', fontWeight: 'bold' },
  },
  {
    id: '2',
    position: { x: 350, y: 100 },
    data: { label: '⚙️ Data Cleansing (Deduplication)' },
    style: { background: 'rgba(30,40,50,0.9)', color: '#fff', border: '1px solid #a855f7', borderRadius: '8px', padding: '15px', fontWeight: 'bold' },
  },
  {
    id: '3',
    position: { x: 650, y: 100 },
    data: { label: '💾 Azure SQL Sync (Gold Layer)' },
    style: { background: 'rgba(30,40,50,0.9)', color: '#fff', border: '1px solid #10b981', borderRadius: '8px', padding: '15px', fontWeight: 'bold' },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
  { id: 'e2-3', source: '2', target: '3', animated: true, style: { stroke: '#a855f7', strokeWidth: 2 } },
];

function App() {
  const [activeProject, setActiveProject] = useState<'katadyn' | 'ekz'>('ekz');
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [ekzTab, setEkzTab] = useState('cockpit');
  const [activeWorkflow, setActiveWorkflow] = useState('sales');
  const [showNotifications, setShowNotifications] = useState(false);
  const [revenue, setRevenue] = useState(0);
  const [qualityScore, setQualityScore] = useState(0);
  const [goldenCount, setGoldenCount] = useState(0);

  // Animated counter on mount
  useEffect(() => {
    const duration = 1400;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setRevenue(Math.round(12.4 * eased * 10) / 10);
      setQualityScore(Math.round(94.2 * eased * 10) / 10);
      setGoldenCount(Math.round(42891 * eased));
      if (step >= steps) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, []);

  const notifications = [
    { id: 1, type: 'error',   icon: '🔴', msg: 'Gestimum connector sync failed — check credentials', time: '09:14' },
    { id: 2, type: 'warning', icon: '🟡', msg: 'Navision data quality score dropped to 71%',          time: '08:52' },
    { id: 3, type: 'info',    icon: '🟢', msg: 'Gold layer successfully updated — 42,891 records',    time: '08:20' },
    { id: 4, type: 'info',    icon: '🟢', msg: 'Finance consolidation pipeline completed in 14.8 min',  time: '07:55' },
  ];

  const activityFeed = [
    { time: '09:14', icon: '🔴', msg: 'Gestimum sync FAILED', detail: 'Connection timeout after 30s' },
    { time: '09:10', icon: '✅', msg: 'GitHub catalog sync OK', detail: '890 assets indexed' },
    { time: '08:55', icon: '✅', msg: 'Dynamics BC sync OK', detail: '9,200 rows · 68ms latency' },
    { time: '08:30', icon: '⚠️', msg: 'Navision quality alert', detail: 'Score dropped: 82 → 71' },
    { time: '08:20', icon: '🏆', msg: 'Gold layer updated', detail: '42,891 golden records' },
    { time: '07:55', icon: '✅', msg: 'Finance pipeline done', detail: '31,200 rows · 14.8 min' },
    { time: '06:00', icon: '✅', msg: 'SAP Sales KPI pipeline OK', detail: '14,500 rows · 2.4 min' },
    { time: '01:00', icon: '✅', msg: 'Nightly MDM dedup run', detail: '847 duplicates merged' },
  ];

  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  const goldenRecords = useMemo(() => processRawDataToGoldenRecords(rawData), []);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          Conactive<span>Nexus</span>
        </div>
        {activeProject === 'ekz' ? (
          <>
            {EKZ_TABS.map(t => (
              <div
                key={t.id}
                className={`nav-item ${ekzTab === t.id ? 'active' : ''}`}
                onClick={() => setEkzTab(t.id)}
              >
                {t.label}
              </div>
            ))}
          </>
        ) : (
          <>
            <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>🏠 Data Hub</div>
            <div className={`nav-item ${activeTab === 'mdm' ? 'active' : ''}`} onClick={() => setActiveTab('mdm')}>🧠 Master Data (MDM)</div>
            <div className={`nav-item ${activeTab === 'data_catalog' ? 'active' : ''}`} onClick={() => setActiveTab('data_catalog')}>📚 Data Catalog</div>
            <div className={`nav-item ${activeTab === 'visual_etl' ? 'active' : ''}`} onClick={() => setActiveTab('visual_etl')}>⚡ Visual ETL Builder</div>
            <div className={`nav-item ${activeTab === 'workflows' ? 'active' : ''}`} onClick={() => setActiveTab('workflows')}>⚙️ Core Workflows</div>
            <div className={`nav-item ${activeTab === 'command_center' ? 'active' : ''}`} onClick={() => setActiveTab('command_center')}>📊 Command Center (PM)</div>
            <div className={`nav-item ${activeTab === 'business_case' ? 'active' : ''}`} onClick={() => setActiveTab('business_case')}>💰 Business Case (ROI)</div>
            <div className={`nav-item ${activeTab === 'data_engine' ? 'active' : ''}`} onClick={() => setActiveTab('data_engine')} style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🗄️ Data Engine
              <span style={{ fontSize: '10px', padding: '1px 6px', background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.4)', color: '#3b82f6', borderRadius: '10px', fontWeight: 700 }}>BETA</span>
            </div>
          </>
        )}
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header" style={{ position: 'relative' }}>
          <div className="title-area">
            <h1 style={{ fontSize: '1.9rem' }}>{activeProject === 'ekz' ? 'EKZ PPM — Projektportfolio' : 'Intelligent Data Platform'}</h1>
            <p>{activeProject === 'ekz' ? 'EKZ AG Zürich · 4 Projekte · CHF 23.5M Total · ' : 'Pilot Use Case: Enterprise Client · 7 Subsidiaries · 6 ERPs · '}<span style={{ color: 'var(--success)' }}>● Live</span></p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Project switcher */}
            <div style={{ position: 'relative' }}>
              <button onClick={() => setShowProjectMenu(v => !v)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, color: '#f1f5f9', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                {activeProject === 'ekz' ? '⚡ EKZ PPM · Prod' : '🏔️ Katadyn Group'}
                <span style={{ fontSize: 10, color: '#64748b' }}>▼</span>
              </button>
              {showProjectMenu && (
                <div style={{ position: 'absolute', top: 44, left: 0, background: '#1a2235', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', zIndex: 300, overflow: 'hidden', minWidth: 220 }}>
                  {[{ id: 'katadyn', label: '🏔️ Katadyn Group', sub: 'Data Platform Pilot' }, { id: 'ekz', label: '⚡ EKZ PPM · Prod', sub: 'EKZ AG Zürich' }].map(p => (
                    <div key={p.id} onClick={() => { setActiveProject(p.id as 'katadyn' | 'ekz'); setShowProjectMenu(false); }} style={{ padding: '12px 16px', cursor: 'pointer', background: activeProject === p.id ? 'rgba(59,130,246,0.1)' : 'transparent', borderBottom: '1px solid rgba(255,255,255,0.05)' }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')} onMouseLeave={e => (e.currentTarget.style.background = activeProject === p.id ? 'rgba(59,130,246,0.1)' : 'transparent')}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#f1f5f9' }}>{p.label}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{p.sub}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(v => !v)}
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '18px', position: 'relative' }}
              >
                🔔
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--danger)', color: '#fff', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{notifications.length}</span>
              </button>
              {showNotifications && (
                <div style={{ position: 'absolute', top: '50px', right: 0, width: '360px', background: '#1a2235', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', zIndex: 200, overflow: 'hidden', animation: 'fadeIn 0.2s ease' }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px' }}>Alerts &amp; Events</span>
                    <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '16px' }}>×</button>
                  </div>
                  {notifications.map(n => (
                    <div key={n.id} style={{ padding: '13px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <span style={{ fontSize: '16px', marginTop: '2px' }}>{n.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', color: '#f1f5f9', lineHeight: 1.4 }}>{n.msg}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{n.time}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ padding: '12px 20px', textAlign: 'center' }}>
                    <button style={{ fontSize: '12px', color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>View all events →</button>
                  </div>
                </div>
              )}
            </div>
            {/* User avatar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '8px 14px' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', color: '#fff' }}>HT</div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9', lineHeight: 1.2 }}>H. Turhal</div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>Admin</div>
              </div>
            </div>
            <div className="status-badge">● System Online</div>
          </div>
        </header>

        {/* EKZ Dashboard - full override */}
        {activeProject === 'ekz' && (
          <div style={{ padding: '4px 0' }}>
            <EKZDashboard activeTab={ekzTab} />
          </div>
        )}

        {activeProject === 'katadyn' && activeTab === 'dashboard' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px' }}>
              {/* Left: KPIs + Architecture */}
              <div>
                <div className="dashboard-grid">
                  <div className="card">
                    <h3>Global Revenue (Simulated)</h3>
                    <div className="value" style={{ color: 'var(--primary)' }}>CHF {revenue.toFixed(1)}M</div>
                    <div className="trend positive">↑ +5.2% vs last month</div>
                  </div>
                  <div className="card">
                    <h3>Data Quality Score</h3>
                    <div className="value" style={{ color: qualityScore >= 90 ? 'var(--success)' : 'var(--warning)' }}>{qualityScore.toFixed(1)}%</div>
                    <div className="trend positive">↑ +2.1% after deduplication</div>
                  </div>
                  <div className="card">
                    <h3>Golden Records</h3>
                    <div className="value">{goldenCount.toLocaleString()}</div>
                    <div className="trend">Across 7 Subsidiaries</div>
                  </div>
                </div>

                <div className="architecture-panel">
                  <h2>Data Lake Architecture (Azure Fabric Simulation)</h2>
                  <p style={{ color: 'var(--text-secondary)' }}>Demonstrating the Bronze, Silver, and Gold data layers connected to the enterprise's legacy systems.</p>
                  <div className="flow-diagram">
                    <div className="node">
                      <h4>Sources (IST)</h4>
                      <ul>
                        <li>Dynamics 365 (KD, KNA)</li>
                        <li>Abacus (Optimus)</li>
                        <li>Navision (Spectra)</li>
                        <li>Gestimum (SteriPEN)</li>
                      </ul>
                    </div>
                    <div className="arrow">→</div>
                    <div className="node">
                      <h4>Data Engine (HEART)</h4>
                      <ul>
                        <li>Bronze: Raw Ingestion</li>
                        <li>Silver: Data Quality Rules</li>
                        <li>Gold: Business Ready</li>
                        <li>Azure ML Inference</li>
                      </ul>
                    </div>
                    <div className="arrow">→</div>
                    <div className="node">
                      <h4>Outputs (SOLL)</h4>
                      <ul>
                        <li>Sales KPI Pipeline</li>
                        <li>Finance Consolidation</li>
                        <li>Power BI Reporting</li>
                        <li>ConactivePM Dashboards</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Activity feed */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* System health */}
                <div style={{ background: 'var(--bg-secondary)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '14px', display: 'flex', justifyContent: 'space-between' }}>
                    System Health
                    <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 600 }}>● All systems</span>
                  </div>
                  {[
                    { label: 'API Gateway',      pct: 100, ok: true  },
                    { label: 'Data Engine',      pct: 97,  ok: true  },
                    { label: 'Gold Layer (SQL)', pct: 100, ok: true  },
                    { label: 'Gestimum Conn.',   pct: 0,   ok: false },
                  ].map(s => (
                    <div key={s.label} style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                        <span style={{ color: '#94a3b8' }}>{s.label}</span>
                        <span style={{ fontWeight: 700, color: s.ok ? 'var(--success)' : 'var(--danger)' }}>{s.ok ? s.pct + '%' : 'ERROR'}</span>
                      </div>
                      <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px' }}>
                        <div style={{ width: s.pct + '%', height: '100%', background: s.ok ? 'var(--success)' : 'var(--danger)', borderRadius: '2px', transition: 'width 1s ease' }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live event log */}
                <div style={{ background: 'var(--bg-secondary)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.05)', flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Live Event Log
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '340px', overflowY: 'auto' }}>
                    {activityFeed.map((ev, i) => (
                      <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '8px 10px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                        <span style={{ fontSize: '14px', marginTop: '1px' }}>{ev.icon}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.msg}</div>
                          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{ev.time} · {ev.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeProject === 'katadyn' && activeTab === 'mdm' && (
          <div className="architecture-panel" style={{ background: 'linear-gradient(145deg, rgba(30,30,40,0.8) 0%, rgba(15,20,30,1) 100%)', border: '1px solid rgba(255,255,255,0.05)', animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
                  Data Quality & MDM Engine
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>Live Pipeline: Transforming 4 messy ERP inputs into 1 Golden Record.</p>
              </div>
            </div>

            {/* Pipeline Visual */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px', background: 'rgba(0,0,0,0.3)', padding: '30px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
              
              {/* Bronze */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '25%' }}>
                <h4 style={{ color: '#ff6b6b', textAlign: 'center', marginBottom: '10px' }}>Bronze (Raw Sources)</h4>
                {rawData.map((record, i) => (
                  <div key={i} style={{ background: 'rgba(255, 107, 107, 0.1)', border: '1px solid rgba(255, 107, 107, 0.2)', padding: '10px', borderRadius: '8px', fontSize: '11px', color: '#ff6b6b' }}>
                    <strong>{record.source_system}</strong>
                    <div style={{ opacity: 0.7, marginTop: '4px' }}>Schema: {record.record_type}</div>
                  </div>
                ))}
              </div>

              {/* Arrow */}
              <div style={{ color: 'var(--text-secondary)', fontSize: '24px', animation: 'pulse 2s infinite' }}>→</div>

              {/* Silver */}
              <div style={{ width: '30%', textAlign: 'center' }}>
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '20px', borderRadius: '50%', width: '160px', height: '160px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', margin: '0 auto', boxShadow: '0 0 30px rgba(59, 130, 246, 0.1)' }}>
                  <h4 style={{ color: 'var(--accent)', marginBottom: '10px' }}>Silver Engine</h4>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>• Deduplication</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>• FX Normalization</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>• Survivorship Rules</div>
                </div>
              </div>

              {/* Arrow */}
              <div style={{ color: 'var(--text-secondary)', fontSize: '24px', animation: 'pulse 2s infinite' }}>→</div>

              {/* Gold */}
              <div style={{ width: '25%', textAlign: 'center' }}>
                <h4 style={{ color: '#fcc419', marginBottom: '20px' }}>Gold (Business Ready)</h4>
                <div style={{ background: 'rgba(252, 196, 25, 0.1)', border: '1px solid rgba(252, 196, 25, 0.3)', padding: '20px', borderRadius: '12px', boxShadow: '0 0 20px rgba(252, 196, 25, 0.1)' }}>
                  <div style={{ fontSize: '32px', marginBottom: '10px' }}>🏆</div>
                  <strong style={{ color: '#fcc419' }}>1 Golden Record</strong>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '5px' }}>Ready for Dashboarding</div>
                </div>
              </div>
            </div>

            {/* Profile Card & Scorecard */}
            <div style={{ display: 'flex', gap: '20px' }}>
              
              {/* Golden Record Profile */}
              <div style={{ flex: 2, background: 'var(--bg-primary)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px' }}>
                <h3 style={{ color: '#fcc419', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', margin: '0 0 20px 0' }}>
                  <span style={{ fontSize: '20px' }}>👤</span> {goldenRecords[0]?.company_name || 'Customer'} Profile
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Entity ID</div>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{goldenRecords[0]?.entity_id}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                      Revenue (CHF) <span style={{ fontSize: '10px', background: 'rgba(59, 130, 246, 0.2)', padding: '2px 6px', borderRadius: '10px', color: 'var(--accent)' }}>Summed from all ERPs</span>
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--success)' }}>CHF {goldenRecords[0]?.total_revenue_chf?.toLocaleString()}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                      Address <span style={{ fontSize: '10px', background: 'rgba(255, 107, 107, 0.2)', padding: '2px 6px', borderRadius: '10px', color: '#ff6b6b' }}>Base: Dynamics BC</span>
                    </div>
                    <div style={{ fontSize: '14px' }}>{goldenRecords[0]?.address}, {goldenRecords[0]?.postal_code} {goldenRecords[0]?.city}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                      Country <span style={{ fontSize: '10px', background: 'rgba(255, 107, 107, 0.2)', padding: '2px 6px', borderRadius: '10px', color: '#ff6b6b' }}>Base: Dynamics BC</span>
                    </div>
                    <div style={{ fontSize: '14px' }}>{goldenRecords[0]?.country}</div>
                  </div>
                </div>
              </div>

              {/* Data Quality Scorecard */}
              <div style={{ flex: 1, background: 'var(--bg-primary)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ color: 'var(--accent)', marginBottom: '20px', margin: '0 0 20px 0' }}>Quality Scorecard</h3>
                
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '48px', fontWeight: 'bold', color: 'var(--success)', textShadow: '0 0 20px rgba(16, 185, 129, 0.3)' }}>98%</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>AI Confidence Score</div>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Duplicates Merged</span>
                    <strong style={{ color: '#fff' }}>4 → 1</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Currencies Normalized</span>
                    <strong style={{ color: '#fff' }}>EUR, USD → CHF</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Missing Fields Filled</span>
                    <strong style={{ color: '#fff' }}>2</strong>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {activeProject === 'katadyn' && activeTab === 'data_catalog' && (
          <div className="architecture-panel" style={{ background: 'linear-gradient(145deg, rgba(20,30,40,0.8) 0%, rgba(10,15,25,1) 100%)', border: '1px solid rgba(255,255,255,0.05)', animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#3b82f6', boxShadow: '0 0 10px #3b82f6' }}></div>
                  Enterprise Data Catalog
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>Discover, govern, and search metadata across the enterprise's 6 ERP systems.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  placeholder="Search assets (e.g. 'Revenue')..." 
                  style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: '#fff', width: '250px' }}
                />
                <button style={{ padding: '10px 20px', borderRadius: '8px', background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Search</button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff', marginBottom: '5px' }}>142</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total Data Assets</div>
              </div>
              <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff6b6b', marginBottom: '5px' }}>89</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Bronze (Raw) Assets</div>
              </div>
              <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fcc419', marginBottom: '5px' }}>12</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gold (Certified) Assets</div>
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '15px 20px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '600' }}>ASSET ID</th>
                    <th style={{ padding: '15px 20px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '600' }}>NAME / DESCRIPTION</th>
                    <th style={{ padding: '15px 20px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '600' }}>SOURCE SYSTEM</th>
                    <th style={{ padding: '15px 20px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '600' }}>LAYER</th>
                    <th style={{ padding: '15px 20px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '600' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { id: 'DS-001', name: 'Enterprise Europe Sales 2026', desc: 'Raw transactional sales data', source: 'Dynamics BC', layer: 'Bronze', color: '#ff6b6b', status: 'Healthy', statusColor: '#10b981' },
                    { id: 'DS-002', name: 'Optimus Inventory', desc: 'Global inventory levels', source: 'Abacus', layer: 'Bronze', color: '#ff6b6b', status: 'Healthy', statusColor: '#10b981' },
                    { id: 'DS-003', name: 'Spectra Customer Master', desc: 'Deduplicated customer records', source: 'Navision', layer: 'Silver', color: '#3b82f6', status: 'Data Quality Warning', statusColor: '#f59e0b' },
                    { id: 'DS-004', name: 'Global Harmonized Revenue', desc: 'Certified group revenue across all subsidiaries', source: 'Nexus Engine', layer: 'Gold', color: '#fcc419', status: 'Certified', statusColor: '#10b981' },
                    { id: 'DS-005', name: 'SteriPEN Procurement', desc: 'Raw vendor purchasing data', source: 'Gestimum', layer: 'Bronze', color: '#ff6b6b', status: 'Sync Failed', statusColor: '#ef4444' }
                  ].map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s', cursor: 'pointer' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '15px 20px', fontSize: '13px', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                      {row.id}
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <div style={{ fontWeight: '500', color: '#fff', fontSize: '14px', marginBottom: '4px' }}>{row.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{row.desc}</div>
                      </td>
                      <td style={{ padding: '15px 20px', fontSize: '13px', color: '#fff' }}>{row.source}</td>
                      <td style={{ padding: '15px 20px' }}>
                        <span style={{ padding: '4px 8px', borderRadius: '4px', background: `${row.color}20`, color: row.color, fontSize: '11px', fontWeight: 'bold' }}>{row.layer}</span>
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: row.statusColor }}>
                          <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: row.statusColor }}></span>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeProject === 'katadyn' && activeTab === 'visual_etl' && (
          <div className="architecture-panel" style={{ background: 'linear-gradient(145deg, rgba(20,30,40,0.8) 0%, rgba(10,15,20,1) 100%)', border: '1px solid rgba(255,255,255,0.05)', animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#3b82f6', boxShadow: '0 0 10px #3b82f6' }}></div>
                  Visual ETL Pipelines
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>Drag-and-drop simulated pipeline for SAP data extraction.</p>
              </div>
              <button style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                + New Pipeline
              </button>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.4)', borderRadius: '12px', height: '450px', position: 'relative', overflow: 'hidden' }}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                fitView
              >
                <Background color="#444" gap={16} size={1} />
                <Controls style={{ background: '#222', border: '1px solid #444', fill: '#fff' }} />
              </ReactFlow>
              
              <div style={{ position: 'absolute', bottom: '20px', left: '40px', right: '40px', padding: '15px', background: 'rgba(0,0,0,0.6)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', zIndex: 10 }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pipeline Status: <strong style={{ color: '#10b981' }}>Healthy</strong></div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Throughput: <strong>24.5 MB/s</strong></div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total Processed: <strong>1.2M Rows</strong></div>
              </div>
            </div>
          </div>
        )}


        {activeProject === 'katadyn' && activeTab === 'workflows' && (
          <div className="workflows-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.5s ease-out' }}>
            <div className="workflow-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div>
                <h2>Core Business Workflows</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>High-priority data orchestrations powered by the Data Engine.</p>
              </div>
              <div className="workflow-tabs" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button className={`nav-item ${activeWorkflow === 'sales' ? 'active' : ''}`} onClick={() => setActiveWorkflow('sales')} style={{ padding: '8px 16px', margin: 0, fontSize: '14px', background: activeWorkflow === 'sales' ? 'var(--primary)' : 'transparent' }}>WF1: Sales KPI</button>
                <button className={`nav-item ${activeWorkflow === 'finance' ? 'active' : ''}`} onClick={() => setActiveWorkflow('finance')} style={{ padding: '8px 16px', margin: 0, fontSize: '14px', background: activeWorkflow === 'finance' ? 'var(--primary)' : 'transparent' }}>WF2: Finance</button>
                <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.2)', margin: '0 5px' }}></div>
                <button onClick={() => alert('Live Connection String generated: OData Feed -> https://api.nexus.ekz.ch/data/v1/gold')} style={{ padding: '8px 16px', margin: 0, fontSize: '14px', background: '#f2c811', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  📊 Export to Power BI
                </button>
              </div>
            </div>

            {activeWorkflow === 'sales' && (
              <div className="architecture-panel" style={{ background: 'linear-gradient(145deg, rgba(30,30,35,0.8) 0%, rgba(20,20,20,1) 100%)', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden', animation: 'fadeIn 0.3s ease-out' }}>
                {/* Decorative background glow */}
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: 'var(--primary)', filter: 'blur(100px)', opacity: '0.1', borderRadius: '50%' }}></div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#4dabf7', boxShadow: '0 0 10px #4dabf7' }}></div>
                    <h3 style={{ color: '#ffffff', margin: 0, fontSize: '20px' }}>Global Sales KPI Pipeline</h3>
                  </div>
                  <span style={{ fontSize: '12px', padding: '4px 10px', background: 'rgba(77, 171, 247, 0.1)', border: '1px solid rgba(77, 171, 247, 0.3)', color: '#4dabf7', borderRadius: '20px', fontWeight: '500' }}>
                    <span style={{ display: 'inline-block', width: '6px', height: '6px', background: '#4dabf7', borderRadius: '50%', marginRight: '6px', animation: 'pulse 2s infinite' }}></span>
                    Live Data (Gold Layer)
                  </span>
                </div>
                
                <div className="dashboard-grid" style={{ marginBottom: '40px', position: 'relative', zIndex: 1 }}>
                  <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Harmonized Revenue</h4>
                    <div className="value" style={{ fontSize: '32px', color: 'var(--primary)', fontWeight: '700' }}>CHF 12.4M</div>
                    <div className="trend positive" style={{ fontSize: '13px', marginTop: '8px' }}>↑ Aggregated from 42,891 Golden Records</div>
                  </div>
                  <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Top Performing Region</h4>
                    <div className="value" style={{ fontSize: '32px', color: '#ffffff', fontWeight: '700' }}>EMEA</div>
                    <div className="trend" style={{ fontSize: '13px', marginTop: '8px', color: 'var(--text-secondary)' }}>CHF 8.2M (Enterprise Europe)</div>
                  </div>
                  <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cross-Selling Potential</h4>
                    <div className="value" style={{ fontSize: '32px', color: '#ff6b6b', fontWeight: '700' }}>+ 14%</div>
                    <div className="trend" style={{ fontSize: '13px', marginTop: '8px', color: 'var(--text-secondary)' }}>Identified via MDM Client Matching</div>
                  </div>
                </div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h4 style={{ color: '#ffffff', marginBottom: '20px', fontSize: '16px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Revenue by Subsidiary</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 'normal' }}>Unified from 6 distinct ERP systems</span>
                  </h4>
                  <div className="bar-chart" style={{ display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                    {[
                      { name: 'Enterprise Europe (Dynamics BC)', value: 45, amount: '5.6M', color: 'var(--primary)' },
                      { name: 'Optimus (Abacus)', value: 25, amount: '3.1M', color: '#4dabf7' },
                      { name: 'Spectra Watermakers (Navision)', value: 15, amount: '1.9M', color: '#ff6b6b' },
                      { name: 'SteriPEN (Gestimum)', value: 15, amount: '1.8M', color: '#fcc419' }
                    ].map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '220px', fontSize: '13px', color: 'var(--text-secondary)' }}>{item.name}</div>
                        <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                          <div style={{ 
                            width: `${item.value}%`, 
                            background: item.color, 
                            height: '100%', 
                            borderRadius: '5px', 
                            boxShadow: `0 0 10px ${item.color}40`,
                            transition: 'width 1s ease-out'
                          }}></div>
                        </div>
                        <div style={{ width: '80px', textAlign: 'right', fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>CHF {item.amount}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeWorkflow === 'finance' && (
              <div className="architecture-panel" style={{ background: 'linear-gradient(145deg, rgba(30,40,30,0.8) 0%, rgba(20,20,20,1) 100%)', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden', animation: 'fadeIn 0.3s ease-out' }}>
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: '#10b981', filter: 'blur(100px)', opacity: '0.1', borderRadius: '50%' }}></div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
                    <h3 style={{ color: '#ffffff', margin: 0, fontSize: '20px' }}>Finance Consolidation</h3>
                  </div>
                  <span style={{ fontSize: '12px', padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', borderRadius: '20px', fontWeight: '500' }}>
                    Month-End Close Optimizer
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', position: 'relative', zIndex: 1 }}>
                  <div style={{ flex: 1, background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '20px', borderRadius: '12px' }}>
                    <h4 style={{ color: '#ff6b6b', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>⏳</span> Legacy Process (IST)
                    </h4>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '5px' }}>~ 3 Weeks</div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>Manual Excel exports from 6 ERPs, manual FX conversion to CHF, and deduplication of inter-company bookings.</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px' }}>
                    <span style={{ fontSize: '24px', color: 'var(--text-secondary)' }}>→</span>
                  </div>
                  <div style={{ flex: 1, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '20px', borderRadius: '12px', boxShadow: '0 0 20px rgba(16, 185, 129, 0.05)' }}>
                    <h4 style={{ color: '#10b981', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>⚡</span> Data Engine (SOLL)
                    </h4>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '5px' }}>3 Days</div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>Automated ingestion, AI-driven inter-company elimination, and live FX mapping in the Azure Gold Layer.</p>
                  </div>
                </div>

                <div className="dashboard-grid" style={{ marginBottom: '0', position: 'relative', zIndex: 1 }}>
                  <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>EBITDA (Harmonized)</h4>
                    <div className="value" style={{ fontSize: '28px', color: '#10b981', fontWeight: '700' }}>CHF 2.1M</div>
                    <div className="trend positive" style={{ fontSize: '13px', marginTop: '8px' }}>Calculated instantly across group</div>
                  </div>
                  <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Inter-Company Bookings</h4>
                    <div className="value" style={{ fontSize: '28px', color: '#ffffff', fontWeight: '700' }}>- 142</div>
                    <div className="trend positive" style={{ fontSize: '13px', marginTop: '8px', color: '#10b981' }}>Automatically Eliminated (100% accuracy)</div>
                  </div>
                  <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-secondary)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>FX Delta Impact</h4>
                    <div className="value" style={{ fontSize: '28px', color: '#fcc419', fontWeight: '700' }}>- 45k</div>
                    <div className="trend" style={{ fontSize: '13px', marginTop: '8px', color: 'var(--text-secondary)' }}>Automated currency normalization</div>
                  </div>
                </div>
              </div>
            )}

            {/* BI Integration Panel */}
            <div style={{ marginTop: '20px', padding: '20px', background: 'rgba(242, 200, 17, 0.1)', border: '1px solid rgba(242, 200, 17, 0.3)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ color: '#f2c811', margin: '0 0 5px 0', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '18px' }}>📊</span> Power BI & Grafana Export Ready
                </h4>
                <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>The Gold Layer view for these workflows is continuously published to the Azure SQL Serverless endpoint.</div>
              </div>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <div style={{ padding: '10px 15px', background: 'rgba(0,0,0,0.4)', borderRadius: '6px', fontFamily: 'monospace', fontSize: '12px', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
                  Server: tcp:nexus-data.database.windows.net,1433
                </div>
                <button onClick={() => alert('Copied connection string to clipboard!')} style={{ padding: '10px 20px', borderRadius: '6px', background: '#f2c811', color: '#000', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  Copy String
                </button>
              </div>
            </div>
          </div>
        )}

        {activeProject === 'katadyn' && activeTab === 'command_center' && (
          <div className="architecture-panel" style={{ background: 'linear-gradient(145deg, rgba(20,20,30,0.8) 0%, rgba(10,10,20,1) 100%)', border: '1px solid rgba(255,255,255,0.05)', animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#a855f7', boxShadow: '0 0 10px #a855f7' }}></div>
                  PM Steuerungscockpit
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>Machbarkeitsstudie · Enterprise Integration Project · Phase 1 Active</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button style={{ padding: '8px 14px', background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.4)', color: '#a855f7', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Export Report</button>
                <span style={{ fontSize: '12px', padding: '4px 10px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', color: '#a855f7', borderRadius: '20px', fontWeight: '500', display: 'flex', alignItems: 'center' }}>Phase 1 Active</span>
              </div>
            </div>

            {/* KPI row */}
            <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
              <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Overall Progress</h4>
                <div className="value" style={{ fontSize: '28px', color: '#a855f7', fontWeight: '700' }}>23%</div>
                <div style={{ width: '100%', background: 'rgba(255,255,255,0.1)', height: '5px', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}><div style={{ width: '23%', background: '#a855f7', height: '100%', borderRadius: '3px' }}></div></div>
              </div>
              <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Budget Burn</h4>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <div className="value" style={{ fontSize: '28px', color: 'var(--success)', fontWeight: '700' }}>CHF 42K</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>/ 180K</div>
                </div>
                <div style={{ width: '100%', background: 'rgba(255,255,255,0.1)', height: '5px', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}><div style={{ width: '23%', background: 'var(--success)', height: '100%', borderRadius: '3px' }}></div></div>
              </div>
              <div className="card" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Risks</h4>
                <div className="value" style={{ fontSize: '28px', color: 'var(--warning)', fontWeight: '700' }}>5</div>
                <div className="trend" style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-secondary)' }}>2 High · 3 Medium</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
              {/* Project phases */}
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                <h3 style={{ color: '#fff', marginBottom: '20px', fontSize: '15px' }}>📅 Project Phases</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { id: 'AP1', name: 'Initialisierung & Scoping',     owner: 'B. Weinstein', period: 'KW14–KW16', pct: 100,  color: 'var(--success)',  status: 'DONE'        },
                    { id: 'AP2', name: 'IST-Aufnahme & Interviews',      owner: 'H. Turhal',   period: 'KW16–KW20', pct: 40,   color: '#a855f7',         status: 'IN PROGRESS' },
                    { id: 'AP3', name: 'Zielbild & Architektur',         owner: 'B. Weinstein', period: 'KW20–KW24', pct: 0,    color: 'rgba(255,255,255,0.15)', status: 'PLANNED' },
                    { id: 'AP4', name: 'Pilot-Implementierung',          owner: 'TBD',          period: 'KW24–KW32', pct: 0,    color: 'rgba(255,255,255,0.15)', status: 'PLANNED' },
                    { id: 'AP5', name: 'Rollout & Abnahme',              owner: 'TBD',          period: 'KW32–KW36', pct: 0,    color: 'rgba(255,255,255,0.15)', status: 'PLANNED' },
                  ].map(ph => (
                    <div key={ph.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.02)', borderLeft: `3px solid ${ph.color}`, padding: '10px 14px', borderRadius: '4px' }}>
                      <div style={{ color: ph.pct === 100 ? 'var(--success)' : ph.pct > 0 ? '#a855f7' : 'var(--text-secondary)', fontWeight: 700, width: '36px', fontSize: '12px' }}>{ph.id}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ color: ph.pct === 0 ? 'var(--text-secondary)' : '#fff', fontWeight: 500, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ph.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{ph.owner} · {ph.period}</div>
                      </div>
                      <div style={{ width: '70px', textAlign: 'right', fontSize: '11px', fontWeight: 700, color: ph.pct === 100 ? 'var(--success)' : ph.pct > 0 ? '#a855f7' : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{ph.status}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Register */}
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                <h3 style={{ color: '#fff', marginBottom: '20px', fontSize: '15px' }}>⚠️ Risk Register</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { risk: 'Gestimum API access not granted', impact: 'High',   prob: 'High',   status: 'OPEN',       owner: 'H. Turhal'   },
                    { risk: 'SAP S/4 data volume exceeds estimate', impact: 'High', prob: 'Medium', status: 'MITIGATED', owner: 'B. Weinstein' },
                    { risk: 'Navision schema undocumented', impact: 'Medium', prob: 'High',   status: 'OPEN',       owner: 'H. Turhal'   },
                    { risk: 'Azure budget overrun (storage)', impact: 'Medium', prob: 'Low',    status: 'MONITORING', owner: 'B. Weinstein' },
                    { risk: 'Timeline delay due to interviews', impact: 'Low',  prob: 'Medium', status: 'OPEN',       owner: 'H. Turhal'   },
                  ].map((r, i) => {
                    const stColor = r.status === 'OPEN' ? 'var(--danger)' : r.status === 'MITIGATED' ? 'var(--success)' : 'var(--warning)';
                    return (
                      <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '10px 12px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', fontSize: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ color: '#f1f5f9', fontWeight: 500, marginBottom: '3px' }}>{r.risk}</div>
                          <div style={{ color: 'var(--text-secondary)' }}>{r.owner} · Impact: <span style={{ color: r.impact === 'High' ? 'var(--danger)' : r.impact === 'Medium' ? 'var(--warning)' : 'var(--success)' }}>{r.impact}</span></div>
                        </div>
                        <span style={{ background: stColor + '20', border: `1px solid ${stColor}40`, color: stColor, borderRadius: '10px', padding: '2px 8px', fontSize: '10px', fontWeight: 700, whiteSpace: 'nowrap' }}>{r.status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* AI Next Best Actions */}
            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
              <h3 style={{ color: '#fff', marginBottom: '16px', fontSize: '15px' }}>🧠 AI · Next Best Actions</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ background: 'rgba(239,68,68,0.1)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}><div style={{ color: 'var(--danger)', fontSize: '11px', fontWeight: 700, marginBottom: '6px' }}>PRIORITY 1</div><div style={{ fontSize: '13px', color: '#fff', lineHeight: 1.4 }}>Schedule missing interview with Gestimum stakeholder (SteriPEN).</div></div>
                <div style={{ background: 'rgba(245,158,11,0.1)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(245,158,11,0.2)' }}><div style={{ color: 'var(--warning)', fontSize: '11px', fontWeight: 700, marginBottom: '6px' }}>PRIORITY 2</div><div style={{ fontSize: '13px', color: '#fff', lineHeight: 1.4 }}>Review Navision data quality anomaly (score: 71). Escalate to AP2 owner.</div></div>
                <div style={{ background: 'rgba(59,130,246,0.1)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(59,130,246,0.2)' }}><div style={{ color: 'var(--accent)', fontSize: '11px', fontWeight: 700, marginBottom: '6px' }}>PRIORITY 3</div><div style={{ fontSize: '13px', color: '#fff', lineHeight: 1.4 }}>Prepare AP3 architecture draft — deadline KW20. Request Dynamics BC schema export.</div></div>
              </div>
            </div>
          </div>
        )}

        {activeProject === 'katadyn' && activeTab === 'business_case' && (
          <div className="tab-content" style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
            <BusinessCaseDashboard />
          </div>
        )}

        {activeProject === 'katadyn' && activeTab === 'data_engine' && (
          <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
            <NexusDataEngine />
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
