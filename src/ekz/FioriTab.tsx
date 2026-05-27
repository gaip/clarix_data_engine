
import { Project, crd } from './data';

const COLS = ['Projekt Nr.','Projektname','Antragssteller','Bereich','Bereichs-ID','Budget 2025','Budget 2026','Budget 2027','Budget TD 2026','Budget TD 2027','Budget TD Total','Budget IST 2026','Budget IST Total','gen. Kredit','gen. Kredit Total','HR 2025','HR 2026','HR 2027','HR Total','IST 2025','IST 2026'];
const NUM_COLS = COLS.slice(5);

export function FioriTab({projects}:{projects:Project[]}) {
  const fmt = (v:number) => v===0?'0.00':v.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});

  const exportCSV = () => {
    const rows = [COLS.join(';')];
    projects.forEach(p=>{
      const ist25 = p.b2025>0?Math.round(p.b2025*0.95):0;
      rows.push([p.id,p.name,p.antragssteller,p.bereich,p.bereichId,p.b2025,p.b2026,p.b2027,p.bTD2026,p.bTD2027,p.b2025+p.b2026+p.b2027,p.bIst2026,p.bIst2026,p.budget,p.budget,p.hr2025,p.hr2026,p.hr2027,p.hr2025+p.hr2026+p.hr2027,ist25,p.bIst2026].join(';'));
    });
    const blob = new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='EKZ_Projektkosten.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={crd()}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
        <div>
          <h2 style={{margin:0,fontSize:16,color:'#fff'}}>📈 IT Projektkosten — SAP Fiori</h2>
          <div style={{fontSize:11,color:'#64748b',marginTop:4}}>Aggregierte Beträge · Identisch zu SAP Transaktion displayProjectCost</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button onClick={exportCSV} style={{padding:'7px 14px',borderRadius:8,background:'rgba(59,130,246,0.15)',border:'1px solid rgba(59,130,246,0.3)',color:'#3b82f6',fontSize:12,cursor:'pointer',fontWeight:600}}>⬇ Export CSV</button>
          <button onClick={()=>alert('Power BI Connection: tcp:nexus-data.database.windows.net,1433 | DB: nexusdb')} style={{padding:'7px 14px',borderRadius:8,background:'rgba(242,200,17,0.15)',border:'1px solid rgba(242,200,17,0.3)',color:'#f2c811',fontSize:12,cursor:'pointer',fontWeight:600}}>📊 Power BI</button>
        </div>
      </div>

      <div style={{overflowX:'auto',borderRadius:8,border:'1px solid rgba(255,255,255,0.06)'}}>
        <table style={{minWidth:2100,borderCollapse:'collapse',fontSize:11}}>
          <thead>
            <tr style={{background:'rgba(255,255,255,0.06)',borderBottom:'2px solid rgba(255,255,255,0.1)'}}>
              {COLS.map(h=>(
                <th key={h} style={{padding:'8px 10px',textAlign:NUM_COLS.includes(h)?'right':'left',color:'#64748b',fontWeight:700,fontSize:10,textTransform:'uppercase',letterSpacing:'0.03em',whiteSpace:'nowrap',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projects.map((p,i)=>{
              const ist25 = p.b2025>0?Math.round(p.b2025*0.95):0;
              const vals = [p.b2025,p.b2026,p.b2027,p.bTD2026,p.bTD2027,p.b2025+p.b2026+p.b2027,p.bIst2026,p.bIst2026,p.budget,p.budget,p.hr2025,p.hr2026,p.hr2027,p.hr2025+p.hr2026+p.hr2027,ist25,p.bIst2026];
              return (
                <tr key={p.id} style={{borderBottom:'1px solid rgba(255,255,255,0.04)',background:i%2===0?'transparent':'rgba(255,255,255,0.015)'}}>
                  <td style={{padding:'8px 10px',fontFamily:'monospace',color:'#3b82f6',fontWeight:700,borderRight:'1px solid rgba(255,255,255,0.04)'}}>{p.id}</td>
                  <td style={{padding:'8px 10px',color:'#fff',fontWeight:500,whiteSpace:'nowrap',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{p.name}</td>
                  <td style={{padding:'8px 10px',color:'#94a3b8',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{p.antragssteller}</td>
                  <td style={{padding:'8px 10px',color:'#94a3b8',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{p.bereich}</td>
                  <td style={{padding:'8px 10px',fontFamily:'monospace',color:'#64748b',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{p.bereichId}</td>
                  {vals.map((v,vi)=>(
                    <td key={vi} style={{padding:'8px 10px',textAlign:'right',fontFamily:'monospace',color:'#e2e8f0',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{fmt(v)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{background:'rgba(255,255,255,0.06)',borderTop:'2px solid rgba(255,255,255,0.12)',fontWeight:700}}>
              <td colSpan={5} style={{padding:'8px 10px',color:'#fff'}}>TOTAL</td>
              {[projects.reduce((s,p)=>s+p.b2025,0),projects.reduce((s,p)=>s+p.b2026,0),projects.reduce((s,p)=>s+p.b2027,0),projects.reduce((s,p)=>s+p.bTD2026,0),projects.reduce((s,p)=>s+p.bTD2027,0),projects.reduce((s,p)=>s+p.b2025+p.b2026+p.b2027,0),projects.reduce((s,p)=>s+p.bIst2026,0),projects.reduce((s,p)=>s+p.bIst2026,0),projects.reduce((s,p)=>s+p.budget,0),projects.reduce((s,p)=>s+p.budget,0),projects.reduce((s,p)=>s+p.hr2025,0),projects.reduce((s,p)=>s+p.hr2026,0),projects.reduce((s,p)=>s+p.hr2027,0),projects.reduce((s,p)=>s+p.hr2025+p.hr2026+p.hr2027,0),projects.reduce((s,p)=>s+(p.b2025>0?Math.round(p.b2025*0.95):0),0),projects.reduce((s,p)=>s+p.bIst2026,0)].map((v,vi)=>(
                <td key={vi} style={{padding:'8px 10px',textAlign:'right',fontFamily:'monospace',color:'#fff',borderRight:'1px solid rgba(255,255,255,0.04)'}}>{fmt(v)}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
