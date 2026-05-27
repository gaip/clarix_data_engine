import { useState } from 'react';
import { Project, crd, pil, inp, btn } from './data';
import { Modal } from './Modal';

const EMPTY: Project = {id:'',name:'',budget:0,spent:0,health:100,phase:'Planung',pm:'',risks:0,bereich:'',bereichId:'',antragssteller:'',b2025:0,b2026:0,b2027:0,bTD2026:0,bTD2027:0,bIst2026:0,hr2025:0,hr2026:0,hr2027:0};
const NUM = ['budget','spent','health','risks','b2025','b2026','b2027','bTD2026','bTD2027','bIst2026','hr2025','hr2026','hr2027'];
const FIELDS:[string,keyof Project][] = [['ID','id'],['Projektname','name'],['Phase','phase'],['Projektleiter (PM)','pm'],['Bereich','bereich'],['Bereichs-ID','bereichId'],['Antragssteller','antragssteller'],['Budget (CHF)','budget'],['Verbraucht IST (CHF)','spent'],['Health Score (0-100)','health'],['Anz. Risiken','risks'],['Budget 2025','b2025'],['Budget 2026','b2026'],['Budget 2027','b2027'],['Budget IST 2026','bIst2026'],['HR 2025 (Std)','hr2025'],['HR 2026 (Std)','hr2026'],['HR 2027 (Std)','hr2027']];

export function CockpitTab({projects, onUpdate}:{projects:Project[];onUpdate:(p:Project[])=>void}) {
  const [editing, setEditing] = useState<Project|null>(null);
  const total = projects.reduce((s,p)=>s+p.budget,0);
  const spent = projects.reduce((s,p)=>s+p.spent,0);
  const risks = projects.reduce((s,p)=>s+p.risks,0);

  const save = () => {
    if (!editing) return;
    const exists = projects.find(p=>p.id===editing.id);
    onUpdate(exists ? projects.map(p=>p.id===editing.id?editing:p) : [...projects, editing]);
    setEditing(null);
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        {[{l:'Projekte',v:projects.length,c:'#3b82f6'},{l:'Total Budget',v:`CHF ${(total/1e6).toFixed(1)}M`,c:'#a855f7'},{l:'Verbraucht',v:`CHF ${(spent/1e6).toFixed(1)}M`,c:'#f59e0b'},{l:'Offene Risiken',v:risks,c:'#ef4444'}].map(k=>(
          <div key={k.l} style={crd()}><div style={{fontSize:26,fontWeight:800,color:k.c}}>{k.v}</div><div style={{fontSize:11,color:'#64748b',marginTop:4}}>{k.l}</div></div>
        ))}
      </div>
      <div style={{display:'flex',justifyContent:'flex-end'}}>
        <button style={btn('#3b82f6')} onClick={()=>setEditing({...EMPTY,id:'P-'+Date.now()})}>+ Projekt hinzufügen</button>
      </div>
      {projects.map(p=>{
        const pct=Math.round(p.spent/p.budget*100);
        const hc=p.health>80?'#10b981':p.health>60?'#f59e0b':'#ef4444';
        return (
          <div key={p.id} style={crd({display:'grid',gridTemplateColumns:'1fr auto',gap:20,alignItems:'center'})}>
            <div>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
                <span style={{fontWeight:700,color:'#fff',fontSize:14}}>{p.name}</span>
                <span style={pil(hc)}>{p.phase}</span>
                <span style={{fontSize:11,color:'#64748b'}}>{p.pm}</span>
              </div>
              <div style={{display:'flex',gap:20,fontSize:12,color:'#94a3b8',marginBottom:8}}>
                <span>Budget: <strong style={{color:'#fff'}}>CHF {(p.budget/1e6).toFixed(1)}M</strong></span>
                <span>Verbraucht: <strong style={{color:pct>85?'#ef4444':'#fff'}}>CHF {(p.spent/1e6).toFixed(1)}M ({pct}%)</strong></span>
                <span>Risiken: <strong style={{color:p.risks>3?'#ef4444':'#f59e0b'}}>{p.risks}</strong></span>
              </div>
              <div style={{background:'rgba(255,255,255,0.06)',borderRadius:4,height:6,overflow:'hidden'}}>
                <div style={{width:Math.min(pct,100)+'%',height:'100%',background:pct>85?'#ef4444':'#3b82f6',borderRadius:4}}/>
              </div>
            </div>
            <div style={{textAlign:'center'}}>
              <div style={{fontSize:30,fontWeight:800,color:hc}}>{p.health}%</div>
              <div style={{fontSize:11,color:'#64748b',marginBottom:10}}>Health Score</div>
              <div style={{display:'flex',gap:6,justifyContent:'center'}}>
                <button style={btn('rgba(255,255,255,0.08)','#94a3b8',{padding:'5px 10px'})} onClick={()=>setEditing({...p})}>✏️</button>
                <button style={btn('rgba(239,68,68,0.15)','#ef4444',{padding:'5px 10px'})} onClick={()=>{if(confirm(`Projekt "${p.name}" wirklich löschen?`))onUpdate(projects.filter(x=>x.id!==p.id));}}>🗑</button>
              </div>
            </div>
          </div>
        );
      })}
      {editing && (
        <Modal title={projects.find(p=>p.id===editing.id)?'Projekt bearbeiten':'Neues Projekt'} onClose={()=>setEditing(null)} width={620}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            {FIELDS.map(([label,field])=>(
              <div key={field} style={['name','bereichId','antragssteller'].includes(field)?{gridColumn:'1/-1'}:{}}>
                <div style={{fontSize:12,color:'#64748b',marginBottom:4}}>{label}</div>
                <input style={inp} value={String(editing[field]??'')} onChange={e=>setEditing((prev:any)=>({...prev,[field]:NUM.includes(field)?Number(e.target.value):e.target.value}))} type={NUM.includes(field)?'number':'text'}/>
              </div>
            ))}
          </div>
          <div style={{display:'flex',gap:10,marginTop:16}}>
            <button style={btn('#10b981')} onClick={save}>💾 Speichern</button>
            <button style={btn('rgba(255,255,255,0.08)','#94a3b8')} onClick={()=>setEditing(null)}>Abbrechen</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
