import React from 'react';

export function Modal({title,onClose,children,width=560}:{title:string;onClose:()=>void;children:React.ReactNode;width?:number}) {
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.78)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center'}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div style={{background:'#111827',border:'1px solid rgba(255,255,255,0.12)',borderRadius:16,padding:28,width,maxHeight:'85vh',overflowY:'auto',boxShadow:'0 25px 60px rgba(0,0,0,0.8)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
          <h3 style={{margin:0,color:'#f1f5f9',fontSize:17}}>{title}</h3>
          <button onClick={onClose} style={{background:'none',border:'none',color:'#64748b',cursor:'pointer',fontSize:24,lineHeight:1,padding:'0 4px'}}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
