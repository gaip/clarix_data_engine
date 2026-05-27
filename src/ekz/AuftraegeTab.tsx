import { useState } from 'react';
import { Auftrag, crd, pil, inp, btn } from './data';
import { Modal } from './Modal';

const EMPTY: Auftrag = {id:'',kunde:'',artikel:'',menge:1,wert:0,status:'Offen',mahnstufe:0,faellig:'',kreditor:''};
const STATI = ['Offen','In Bearbeitung','Gemahnt','Abgeschlossen'];

export function AuftraegeTab({auftraege, onUpdate}:{auftraege:Auftrag[];onUpdate:(a:Auftrag[])=>void}) {
  const [editing, setEditing] = useState<Auftrag|null>(null);
  const total = auftraege.reduce((s,a)=>s+a.wert,0);

  const save = () => {
    if (!editing) return;
    const exists = auftraege.find(a=>a.id===editing.id);
    onUpdate(exists ? auftraege.map(a=>a.id===editing.id?editing:a) : [...auftraege, editing]);
    setEditing(null);
  };

  return (
    <div style={crd()}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
        <div>
          <h2 style={{margin:0,fontSize:16,color:'#fff'}}>SAP SD — Kundenaufträge</h2>
          <div style={{fontSize:12,color:'#64748b',marginTop:4}}>{auftraege.length} Aufträge · Total CHF {(total/1000).toFixed(0)}K</div>
        </div>
        <button style={btn('#3b82f6')} onClick={()=>setEditing({...EMPTY,id:'SD-'+Date.now()})}>+ Auftrag</button>
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:10}}>
        {auftraege.map(a=>(
          <div key={a.id} style={{display:'grid',gridTemplateColumns:'140px 1fr 120px 110px 110px 110px 80px',gap:10,alignItems:'center',padding:'12px 14px',background:a.mahnstufe>=2?'rgba(239,68,68,0.08)':'rgba(255,255,255,0.02)',borderRadius:10,border:`1px solid ${a.mahnstufe>=2?'rgba(239,68,68,0.3)':'rgba(255,255,255,0.06)'}`}}>
            <span style={{fontFamily:'monospace',fontSize:11,color:'#3b82f6',fontWeight:700}}>{a.id}</span>
            <div>
              <div style={{fontSize:13,color:'#fff',fontWeight:500}}>{a.artikel}</div>
              <div style={{fontSize:11,color:'#64748b',marginTop:2}}>{a.kunde} · {a.kreditor}</div>
            </div>
            <span style={{fontSize:13,color:'#fff',textAlign:'right'}}>CHF {a.wert.toLocaleString('de-CH')}</span>
            <span style={{fontSize:11,color:a.mahnstufe>=2?'#ef4444':'#64748b',textAlign:'center'}}>Fällig: {a.faellig}</span>
            {a.mahnstufe>0 ? <span style={{...pil('#ef4444'),textAlign:'center' as const}}>Mahnstufe {a.mahnstufe}</span> : <span/>}
            <span style={pil(a.status==='Offen'?'#3b82f6':a.status==='Gemahnt'?'#ef4444':a.status==='Abgeschlossen'?'#10b981':'#f59e0b')}>{a.status}</span>
            <div style={{display:'flex',gap:4}}>
              <button style={btn('rgba(255,255,255,0.08)','#94a3b8',{padding:'5px 9px'})} onClick={()=>setEditing({...a})}>✏️</button>
              <button style={btn('rgba(239,68,68,0.15)','#ef4444',{padding:'5px 9px'})} onClick={()=>{if(confirm(`Auftrag ${a.id} löschen?`))onUpdate(auftraege.filter(x=>x.id!==a.id));}}>🗑</button>
            </div>
          </div>
        ))}
      </div>

      {auftraege.some(a=>a.mahnstufe>=2) && (
        <div style={{marginTop:14,padding:'12px 16px',background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:10,fontSize:13,color:'#ef4444'}}>
          ⚠️ {auftraege.filter(a=>a.mahnstufe>=2).map(a=>a.id).join(', ')} überfällig — Eskalation an Debitorenbuchhaltung empfohlen.
        </div>
      )}

      {editing && (
        <Modal title={auftraege.find(a=>a.id===editing.id)?'Auftrag bearbeiten':'Neuer Auftrag'} onClose={()=>setEditing(null)}>
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            {([['Auftrags-ID','id','text'],['Kunde','kunde','text'],['Artikel / Leistung','artikel','text'],['Kreditor / Lieferant','kreditor','text'],['Menge','menge','number'],['Wert (CHF)','wert','number'],['Fällig am','faellig','date'],['Mahnstufe','mahnstufe','number']] as [string,keyof Auftrag,string][]).map(([label,field,type])=>(
              <div key={field}>
                <div style={{fontSize:12,color:'#64748b',marginBottom:4}}>{label}</div>
                <input style={inp} type={type} value={String(editing[field]??'')} onChange={e=>setEditing((p:any)=>({...p,[field]:['menge','wert','mahnstufe'].includes(field)?Number(e.target.value):e.target.value}))}/>
              </div>
            ))}
            <div>
              <div style={{fontSize:12,color:'#64748b',marginBottom:4}}>Status</div>
              <select style={inp} value={editing.status} onChange={e=>setEditing(p=>({...p!,status:e.target.value}))}>
                {STATI.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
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
