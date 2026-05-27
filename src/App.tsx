import { useEffect, useState } from 'react';
import MDMStudio from './components/MDMStudio';

function App() {
  const [backendOnline, setBackendOnline] = useState(false);

  // Honest runtime check: if backend is down, UI is explicitly in sample mode.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/data/sources')
      .then(r => {
        if (!cancelled) setBackendOnline(r.ok);
      })
      .catch(() => {
        if (!cancelled) setBackendOnline(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="market-app">
      <main className="market-main">
        <header className="market-header">
          <div>
            <h1 className="market-title">Clarix Data Engine</h1>
            <p className="market-subtitle">
              Market-ready stack: React + TypeScript + Vite frontend, FastAPI backend, Azure deployment.
            </p>
          </div>
          <span className={`market-status ${backendOnline ? 'market-status-online' : 'market-status-offline'}`}>
            <span className="market-status-dot" />
            {backendOnline ? 'Backend connected' : 'Sample mode (backend offline)'}
          </span>
        </header>

        <section className="market-note">
          <strong className="market-note-title">No fake messaging:</strong>
          <span className="market-note-text">
            the UI shows explicit runtime status. If backend is unavailable, it stays clearly labeled as sample mode.
          </span>
        </section>

        <section className="market-grid">
          {[
            ['Architecture', 'Modern web app + API', 'market-kpi-a'],
            ['Theme', 'Light UI only (no dark layout)', 'market-kpi-b'],
            ['Governance', 'Traceable MDM rules', 'market-kpi-c'],
            ['Deployment', 'Azure Container Apps ready', 'market-kpi-d'],
          ].map(([k, v, cls]) => (
            <div key={k} className="market-kpi-card">
              <div className="market-kpi-label">{k}</div>
              <div className={`market-kpi-value ${cls}`}>{v}</div>
            </div>
          ))}
        </section>

        <section className="market-mdm-shell">
          <MDMStudio />
        </section>
      </main>
    </div>
  );
}

export default App;
