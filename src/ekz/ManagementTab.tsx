import { useState } from 'react';
import { CeoAction, crd, pil, inp, btn } from './data';
import { Modal } from './Modal';

const STATI = ['DRINGEND','AUSSTEHEND','IN VORBEREITUNG','ERLEDIGT'];
const EMPTY: CeoAction = {id:'',prio:1,empfaenger:'CEO',titel:'',beschreibung:'',deadline:'',status:'AUSSTEHEND',color:'#3b82f6',actionPlan:''};

export function ManagementTab({actions, onUpdate}:{actions:CeoAction[];onUpdate:(a:CeoAction[])=>void}) {
  const [actionModal, setActionModal] = useState<CeoAction|null>(null);
  const [editModal, setEditModal] = useState<CeoAction|null>(null);
  const [apDraft, setApDraft] = useState('');

  const openActionPlan = (a: CeoAction) => { setActionModal(a); setApDraft(a.actionPlan||''); };

  const saveActionPlan = () => {
    if (!actionModal) return;
    onUpdate(actions.map(a=>a.id===actionModal.id?{...a,actionPlan:apDraft,status:'IN VORBEREITUNG'}:a));
    setActionModal(null);
  };

  const saveEdit = () => {
    if (!editModal) return;
    const exists = actions.find(a=>a.id===editModal.id);
    onUpdate(exists ? actions.map(a=>a.id===editModal.id?editModal:a) : [...actions, editModal]);
    setEditModal(null);
  };

  const summary = `Das EKZ-Portfolio zeigt einen gemischten Status: ${actions.filter(a=>a.status==='ERLEDIGT').length} von ${actions.length} Massnahmen erledigt. ${actions.filter(a=>a.status==='DRINGEND').length} Punkte sind dringend.`;

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}}>
      {/* Executive Summary */}
      <div style={crd({background:'linear-gradient(135deg,rgba(59,130,246,0.1),rgba(168,85,247,0.1))',border:'1px solid rgba(59,130,246,0.2)'})}>
        <div style={{fontSize:11,color:'#64748b',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8}}>KI-GENERIERT · Stand {new Date().toLocaleDateString('de-CH')}</div>
        <h2 style={{margin:0,color:'#fff',fontSize:18}}>🧠 Executive Summary — EKZ Projektportfolio</h2>
        <p style={{color:'#94a3b8',fontSize:13,lineHeight:1.7,marginTop:12,marginBottom:0}}>{summary}</p>
      </div>

      <div style={{display:'flex',justifyContent:'flex-end'}}>
        <button style={btn('#3b82f6')} onClick={()=>setEditModal({...EMPTY,id:'AC-'+Date.now()})}>+ Massnahme hinzufügen</button>
      </div>

      {[...actions].sort((a,b)=>a.prio-b.prio).map(a=>(
        <div key={a.id} style={crd({borderLeft:`4px solid ${a.color}`})}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
            <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
              <span style={{fontSize:11,fontWeight:800,color:a.color,background:a.color+'15',border:`1px solid ${a.color}30`,borderRadius:6,padding:'2px 8px'}}>PRIORITÄT {a.prio}</span>
              <span style={{fontSize:11,fontWeight:700,color:'#94a3b8',background:'rgba(255,255,255,0.06)',borderRadius:6,padding:'2px 10px'}}>An: {a.empfaenger}</span>
              {a.actionPlan && <span style={pil('#10b981')}>✓ Action Plan vorhanden</span>}
            </div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <span style={{fontSize:11,color:'#64748b'}}>Deadline: {a.deadline}</span>
              <span style={pil(a.color)}>{a.status}</span>
            </div>
          </div>
          <div style={{fontSize:15,fontWeight:700,color:'#fff',marginBottom:8}}>{a.titel}</div>
          <div style={{fontSize:13,color:'#94a3b8',lineHeight:1.6,marginBottom:a.actionPlan?12:0}}>{a.beschreibung}</div>
          {a.actionPlan && (
            <div style={{background:'rgba(16,185,129,0.08)',border:'1px solid rgba(16,185,129,0.2)',borderRadius:8,padding:'12px 14px',fontSize:12,color:'#d1fae5',lineHeight:1.7,marginBottom:4,whiteSpace:'pre-wrap'}}>{a.actionPlan}</div>
          )}
          <div style={{display:'flex',gap:10,marginTop:14}}>
            <button style={btn(a.color+'20',a.color,{border:`1px solid ${a.color}40`})} onClick={()=>openActionPlan(a)}>
              {a.actionPlan?'✏️ Action Plan bearbeiten →':'📋 Action Plan erstellen →'}
            </button>
            <button style={btn('rgba(255,255,255,0.06)','#94a3b8')} onClick={()=>setEditModal({...a})}>⚙️ Bearbeiten</button>
            <button style={btn('rgba(239,68,68,0.1)','#ef4444')} onClick={()=>{if(confirm('Massnahme löschen?'))onUpdate(actions.filter(x=>x.id!==a.id));}}>🗑</button>
          </div>
        </div>
      ))}

      {/* Action Plan Modal */}
      {actionModal && (
        <Modal title={`Action Plan: ${actionModal.titel}`} onClose={()=>setActionModal(null)} width={660}>
          <div style={{marginBottom:12,padding:'10px 14px',background:'rgba(255,255,255,0.03)',borderRadius:8,fontSize:12,color:'#94a3b8'}}>{actionModal.beschreibung}</div>
          <div style={{fontSize:12,color:'#64748b',marginBottom:8}}>Action Plan (Schritte, Verantwortliche, Fristen):</div>
          <textarea value={apDraft} onChange={e=>setApDraft(e.target.value)} rows={10} style={{...inp,resize:'vertical',lineHeight:1.7}} placeholder={`Beispiel:\n1. Sofortmassnahme: Scope-Review mit PM einleiten — Verantwortlich: ${actionModal.empfaenger} — bis: ${actionModal.deadline}\n2. Budget-Freigabe beantragen\n3. Stakeholder informieren\n4. Wöchentliches Status-Update einrichten`}/>
          <div style={{display:'flex',gap:10,marginTop:14}}>
            <button style={btn('#10b981')} onClick={saveActionPlan}>💾 Speichern & Status → In Vorbereitung</button>
            <button style={btn('rgba(255,255,255,0.08)','#94a3b8')} onClick={()=>setActionModal(null)}>Abbrechen</button>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {editModal && (
        <Modal title={actions.find(a=>a.id===editModal.id)?'Massnahme bearbeiten':'Neue Massnahme'} onClose={()=>setEditModal(null)}>
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Priorität</div><input style={inp} type="number" min={1} value={editModal.prio} onChange={e=>setEditModal(p=>({...p!,prio:Number(e.target.value)}))}/></div>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Empfänger</div><input style={inp} value={editModal.empfaenger} onChange={e=>setEditModal(p=>({...p!,empfaenger:e.target.value}))}/></div>
            </div>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Titel</div><input style={inp} value={editModal.titel} onChange={e=>setEditModal(p=>({...p!,titel:e.target.value}))}/></div>
            <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Beschreibung</div><textarea rows={3} style={{...inp,resize:'vertical'}} value={editModal.beschreibung} onChange={e=>setEditModal(p=>({...p!,beschreibung:e.target.value}))}/></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Deadline</div><input style={inp} type="date" value={editModal.deadline} onChange={e=>setEditModal(p=>({...p!,deadline:e.target.value}))}/></div>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Status</div>
                <select style={inp} value={editModal.status} onChange={e=>setEditModal(p=>({...p!,status:e.target.value}))}>
                  {STATI.map(s=><option key={s} value={s}>{s}</option>)}
                </select></div>
              <div><div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Farbe</div>
                <select style={inp} value={editModal.color} onChange={e=>setEditModal(p=>({...p!,color:e.target.value}))}>
                  {[['#ef4444','Rot'],['#f59e0b','Orange'],['#3b82f6','Blau'],['#10b981','Grün'],['#a855f7','Lila']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
                </select></div>
            </div>
            <div style={{display:'flex',gap:10,marginTop:8}}>
              <button style={btn('#10b981')} onClick={saveEdit}>💾 Speichern</button>
              <button style={btn('rgba(255,255,255,0.08)','#94a3b8')} onClick={()=>setEditModal(null)}>Abbrechen</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
