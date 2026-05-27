// @ts-nocheck
import React from 'react';

export type Project = { id:string;name:string;budget:number;spent:number;health:number;phase:string;pm:string;risks:number;bereich:string;bereichId:string;antragssteller:string;b2025:number;b2026:number;b2027:number;bTD2026:number;bTD2027:number;bIst2026:number;hr2025:number;hr2026:number;hr2027:number; };
export type Auftrag = { id:string;kunde:string;artikel:string;menge:number;wert:number;status:string;mahnstufe:number;faellig:string;kreditor:string; };
export type Risiko  = { id:string;titel:string;projekt:string;score:number;impact:string;wkeit:string;status:string;massnahme:string; };
export type CeoAction = { id:string;prio:number;empfaenger:string;titel:string;beschreibung:string;deadline:string;status:string;color:string;actionPlan:string; };

export const DEF_PROJECTS:Project[] = [
  {id:'CK',name:'Kernkraftwerk Beznau (CK)',budget:8200000,spent:6100000,health:74,phase:'Realisierung',pm:'A. Müller',risks:3,bereich:'Energie',bereichId:'EN-01',antragssteller:'M. Weber',b2025:2100000,b2026:3400000,b2027:2700000,bTD2026:5500000,bTD2027:8200000,bIst2026:6100000,hr2025:4200,hr2026:6800,hr2027:5400},
  {id:'CR',name:'Rechenzentrum Migration (CR)',budget:4800000,spent:1200000,health:91,phase:'Initialisierung',pm:'H. Turhal',risks:1,bereich:'IT',bereichId:'IT-02',antragssteller:'H. Turhal',b2025:0,b2026:2400000,b2027:2400000,bTD2026:2400000,bTD2027:4800000,bIst2026:1200000,hr2025:0,hr2026:3200,hr2027:3200},
  {id:'CU',name:'Smart Grid Upgrade (CU)',budget:6900000,spent:5800000,health:52,phase:'Abschluss',pm:'S. Keller',risks:5,bereich:'Netz',bereichId:'NE-03',antragssteller:'P. Brunner',b2025:3200000,b2026:2500000,b2027:1200000,bTD2026:5700000,bTD2027:6900000,bIst2026:5800000,hr2025:6400,hr2026:5000,hr2027:2400},
  {id:'IT',name:'ERP S/4HANA Rollout (IT)',budget:3600000,spent:890000,health:88,phase:'Planung',pm:'B. Frei',risks:2,bereich:'IT',bereichId:'IT-04',antragssteller:'B. Frei',b2025:0,b2026:2026000,b2027:1574000,bTD2026:2026000,bTD2027:3600000,bIst2026:890000,hr2025:0,hr2026:4050,hr2027:3150},
];
export const DEF_AUFTRAEGE:Auftrag[] = [
  {id:'SD-40012381',kunde:'EKZ Verteilnetz AG',artikel:'Transformator 110kV',menge:2,wert:184000,status:'Offen',mahnstufe:0,faellig:'2026-05-15',kreditor:'ABB AG'},
  {id:'SD-40012244',kunde:'EKZ Eltop AG',artikel:'Kabelverlegung 16mm²',menge:1200,wert:96000,status:'Gemahnt',mahnstufe:2,faellig:'2026-04-01',kreditor:'NKT GmbH'},
  {id:'SD-40011998',kunde:'EKZ Holding',artikel:'Servicevertrag IT-Infrastruktur',menge:1,wert:42000,status:'In Bearbeitung',mahnstufe:0,faellig:'2026-06-30',kreditor:'IBM SA'},
];
export const DEF_RISIKEN:Risiko[] = [
  {id:'R01',titel:'S/4HANA Datenmigration — Vollständigkeit',projekt:'IT',score:82,impact:'Kritisch',wkeit:'Hoch',status:'OFFEN',massnahme:'Datenbankaudit bis KW22'},
  {id:'R02',titel:'Smart Grid — Netzstabilität bei Peak-Load',projekt:'CU',score:74,impact:'Hoch',wkeit:'Hoch',status:'OFFEN',massnahme:'Lasttest simulieren'},
  {id:'R03',titel:'Beznau — Regulatorische Genehmigung ENSI',projekt:'CK',score:68,impact:'Hoch',wkeit:'Mittel',status:'MONITORING',massnahme:'Antrag KW20 einreichen'},
  {id:'R04',titel:'Lieferverzug ABB Transformatoren',projekt:'CK',score:61,impact:'Hoch',wkeit:'Mittel',status:'OFFEN',massnahme:'Alternativlieferant anfragen'},
  {id:'R05',titel:'Budget Overrun CU — CHF 1.2M',projekt:'CU',score:58,impact:'Mittel',wkeit:'Hoch',status:'ESKALIERT',massnahme:'CFO Freigabe bis KW19'},
  {id:'R06',titel:'Fachkräftemangel — 3 offene Stellen',projekt:'IT',score:45,impact:'Mittel',wkeit:'Mittel',status:'MONITORING',massnahme:'Recruiting beschleunigen'},
  {id:'R07',titel:'Cybersecurity — OT/IT Konvergenz',projekt:'CR',score:39,impact:'Mittel',wkeit:'Niedrig',status:'MONITORING',massnahme:'Pen-Test Q3 2026'},
  {id:'R08',titel:'Wechselkurs CHF/EUR Exposure',projekt:'CK',score:28,impact:'Niedrig',wkeit:'Mittel',status:'AKZEPTIERT',massnahme:'FX Hedge prüfen'},
];
export const DEF_ACTIONS:CeoAction[] = [
  {id:'a1',prio:1,empfaenger:'CEO',titel:'Smart Grid (CU) — Sofortmassnahme Budget',beschreibung:'CHF 1.2M Overrun genehmigen oder Scope reduzieren. Entscheid bis 15.05.2026 erforderlich.',deadline:'2026-05-15',status:'DRINGEND',color:'#ef4444',actionPlan:''},
  {id:'a2',prio:2,empfaenger:'CFO',titel:'S/4HANA (IT) — CAPEX Freigabe Q3',beschreibung:'Zusatzbudget CHF 800K für Lizenz-Upgrade genehmigen. ROI-Analyse liegt vor.',deadline:'2026-05-31',status:'AUSSTEHEND',color:'#f59e0b',actionPlan:''},
  {id:'a3',prio:3,empfaenger:'CTO',titel:'Rechenzentrum (CR) — Go/NoGo Phase 2',beschreibung:'Technische Architektur Review abgeschlossen. Freigabe für Realisierungsphase erforderlich.',deadline:'2026-06-15',status:'IN VORBEREITUNG',color:'#3b82f6',actionPlan:''},
];

export const lsGet=<T,>(k:string,d:T):T=>{try{const s=localStorage.getItem(k);return s?JSON.parse(s):d;}catch{return d;}};
export const lsSet=(k:string,v:unknown)=>localStorage.setItem(k,JSON.stringify(v));
export const crd=(e:React.CSSProperties={})=>({background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:12,padding:'18px 22px',...e} as React.CSSProperties);
export const pil=(color:string)=>({background:color+'20',color,border:`1px solid ${color}40`,borderRadius:20,padding:'2px 10px',fontSize:10,fontWeight:700,whiteSpace:'nowrap'} as React.CSSProperties);
export const inp={padding:'8px 10px',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.15)',borderRadius:6,color:'#f1f5f9',fontSize:13,width:'100%',boxSizing:'border-box' as const,fontFamily:'inherit'};
export const btn=(bg:string,fg='#fff',extra:React.CSSProperties={})=>({padding:'8px 16px',background:bg,border:'none',borderRadius:8,color:fg,cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:'inherit',...extra} as React.CSSProperties);
