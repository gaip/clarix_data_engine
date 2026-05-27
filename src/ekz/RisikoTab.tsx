import { useState } from 'react';
import { Risiko, crd, pil, inp, btn } from './data';
import { Modal } from './Modal';

const EMPTY: Risiko = {id:'',titel:'',projekt:'',score:50,impact:'Mittel',wkeit:'Mittel',status:'OFFEN',massnahme:''};
const IMPACTS = ['Kritisch','Hoch','Mittel','Niedrig'];
const WKEITS  = ['Hoch','Mittel','Niedrig'];
const STATI   = ['OFFEN','ESKALIERT','MONITORING','AKZEPTIERT','GESCHLOSSEN'];

export function RisikoTab({risiken, onUpdate}:{risiken:Risiko[];onUpdate:(r:Risiko[])=>void}) {
  const [editing, setEditing] = useState<Risiko|null>(null);
  const sorted = [...risiken].sort((a,b)=>b.score-a.score);

  const save = () => {
    if (!editing) return;
    const exists = risiken.find(r=>r.id===editing.id);
    onUpdate(exists ? risiken.map(r=>r.id===editing.id?editing:r) : [...risiken, editing]);
    setEditing(null);
  };

  const sc = (status:string) => status==='OFFEN'?'#ef4444':status==='ESKALIERT'?'#a855f7':status==='MONITORING'?'#f59e0b':status==='AKZEPTIERT'?'#10b981':'#64748b';
  const bc = (score:number) => score>70?'#ef4444':score>50?'#f59e0b':'#10b981';

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
        {[
          {l:'Gesamt Risiken',v:risiken.length,c:'#94a3b8'},
          {l:'Kritisch / Offen',v:risiken.filter(r=>r.status==='OFFEN'||r.status==='ESKALIERT').length,c:'#ef4444'},
          {l:'Ø KI-Score',v:risiken.length?Math.round(risiken.reduce((s,r)=>s+r.score,0)/risiken.length):0,c:'#f59e0b'},
        ].map(k=>(
          <div key={k.l} style={crd()}><div style={{fontSize:28,fontWeight:800,color:k.c}}>{k.v}</div><div style={{fontSize:11,color:'#64748b',marginTop:4}}>{k.l}</div></div>
        ))}
      </div>

      <div style={{display:'flex',justifyContent:'flex-end'}}>
        <button style={btn('#3b82f6')} onClick={()=>setEditing({...EMPTY,id:'R'+String(risiken.length+1).padStart(2,'0')})}>+ Risiko hinzufügen</button>
      </div>

      {sorted.map(r=>(
        <div key={r.id} style={crd({display:'flex',gap:16,alignItems:'center'})}>
          <div style={{textAlign:'center',minWidth:48}}>
            <div style={{fontSize:24,fontWeight:800,color:bc(r.score)}}>{r.score}</div>
            <div style={{fontSize:9,color:'#64748b',marginTop:2}}>KI-SCORE</div>
          </div>
          <div style={{flex:1}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6,flexWrap:'wrap'}}>
              <span style={{fontWeight:700,color:'#fff',fontSize:13}}>{r.titel}</span>
              <span style={pil('#3b82f6')}>{r.projekt}</span>
              <span style={pil(sc(r.status))}>{r.status}</span>
            </div>
            <div style={{background:'rgba(255,255,255,0.06)',borderRadius:4,height:5,marginBottom:8,overflow:'hidden'}}>
              <div style={{width:r.score+'%',height:'100%',background:bc(r.score),borderRadius:4,transition:'width 0.8s ease'}}/>
            </div>
            <div style={{fontSize:11,color:'#64748b'}}>
              Impact: <span style={{color:'#94a3b8'}}>{r.impact}</span> · Wahrscheinlichkeit: <span style={{color:'#94a3b8'}}>{r.wkeit}</span> · Massnahme: <span style={{color:'#f1f5f9'}}>{r.massnahme}</span>
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            <button style={btn('rgba(255,255,255,0.08)','#94a3b8',{padding:'6px 12px'})} onClick={()=>setEditing({...r})}>✏️ Bearbeiten</button>
            <button style={btn('rgba(239,68,68,0.12)','#ef4444',{padding:'6px 12px'})} onClick={()=>{if(confirm(`Risiko "${r.titel}" löschen?`))onUpdate(risiken.filter(x=>x.id!==r.id));}}>🗑 Löschen</button>
          </div>
        </div>
      ))}

      {editing && (
        <Modal title={risiken.find(r=>r.id===editing.id)?'Risiko bearbeiten':'Neues Risiko'} onClose={()=>setEditing(null)}>
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Risiko-ID</div><input style={inp} value={editing.id} onChange={e=>setEditing(p=>({...p!,id:e.target.value}))}/></div>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Titel</div><input style={inp} value={editing.titel} onChange={e=>setEditing(p=>({...p!,titel:e.target.value}))}/></div>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Projekt-ID (z.B. CK, CR, CU, IT)</div><input style={inp} value={editing.projekt} onChange={e=>setEditing(p=>({...p!,projekt:e.target.value}))}/></div>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Massnahme</div><input style={inp} value={editing.massnahme} onChange={e=>setEditing(p=>({...p!,massnahme:e.target.value}))}/></div>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>KI-Score (0–100)</div><input style={inp} type="number" min={0} max={100} value={editing.score} onChange={e=>setEditing(p=>({...p!,score:Number(e.target.value)}))}/></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Impact</div>
                <select style={inp} value={editing.impact} onChange={e=>setEditing(p=>({...p!,impact:e.target.value}))}>
                  {IMPACTS.map(i=><option key={i} value={i}>{i}</option>)}
                </select></div>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Wahrscheinlichkeit</div>
                <select style={inp} value={editing.wkeit} onChange={e=>setEditing(p=>({...p!,wkeit:e.target.value}))}>
                  {WKEITS.map(w=><option key={w} value={w}>{w}</option>)}
                </select></div>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Status</div>
                <select style={inp} value={editing.status} onChange={e=>setEditing(p=>({...p!,status:e.target.value}))}>
                  {STATI.map(s=><option key={s} value={s}>{s}</option>)}
                </select></div>
            </div>
            <div style={{display:'flex',gap:10,marginTop:8}}>
              <button style={btn('#10b981')} onClick={save}>💾 Speichern</button>
              <button style={btn('rgba(255,255,255,0.08)','#94a3b8')} onClick={()=>setEditing(null)}>Abbrechen</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
