import { useState } from "react";
import { lsGet, lsSet, DEF_PROJECTS, DEF_AUFTRAEGE, DEF_RISIKEN, DEF_ACTIONS, Project, Auftrag, Risiko, CeoAction } from './ekz/data';
import { CockpitTab } from './ekz/CockpitTab';
import { AuftraegeTab } from './ekz/AuftraegeTab';
import { FioriTab } from './ekz/FioriTab';
import { RisikoTab } from './ekz/RisikoTab';
import { ManagementTab } from './ekz/ManagementTab';
import ClarixDataEngine from './components/ClarixDataEngine';
import BusinessCaseDashboard from './components/BusinessCaseDashboard';

export const EKZ_TABS = [
  { id:'cockpit',     label:'📊 Projektcockpit' },
  { id:'auftraege',   label:'📋 Kundenaufträge' },
  { id:'fiori',       label:'📈 Fiori Reports' },
  { id:'risiko',      label:'⚠️ Risiko-Radar' },
  { id:'mgmt',        label:'🎯 Management' },
  { id:'data_engine', label:'🗄️ Data Engine' },
  { id:'business_case',label:'💰 Business Case' },
];

export default function EKZDashboard({ activeTab }: { activeTab: string }) {
  const [projects,  setProjects]  = useState<Project[]>(()   => lsGet('ekz_p',  DEF_PROJECTS));
  const [auftraege, setAuftraege] = useState<Auftrag[]>(()   => lsGet('ekz_a',  DEF_AUFTRAEGE));
  const [risiken,   setRisiken]   = useState<Risiko[]>(()    => lsGet('ekz_r',  DEF_RISIKEN));
  const [actions,   setActions]   = useState<CeoAction[]>(()  => lsGet('ekz_ac', DEF_ACTIONS));

  const updP  = (d: Project[])   => { setProjects(d);  lsSet('ekz_p',  d); };
  const updA  = (d: Auftrag[])   => { setAuftraege(d); lsSet('ekz_a',  d); };
  const updR  = (d: Risiko[])    => { setRisiken(d);   lsSet('ekz_r',  d); };
  const updAc = (d: CeoAction[]) => { setActions(d);   lsSet('ekz_ac', d); };

  return (
    <div style={{ fontFamily: '"Inter", sans-serif', color: '#f1f5f9' }}>
      {activeTab === 'cockpit'      && <CockpitTab    projects={projects}   onUpdate={updP}  />}
      {activeTab === 'auftraege'    && <AuftraegeTab  auftraege={auftraege} onUpdate={updA}  />}
      {activeTab === 'fiori'        && <FioriTab       projects={projects}                    />}
      {activeTab === 'risiko'       && <RisikoTab      risiken={risiken}     onUpdate={updR}  />}
      {activeTab === 'mgmt'         && <ManagementTab  actions={actions}     onUpdate={updAc} />}
      {activeTab === 'data_engine'  && <ClarixDataEngine />}
      {activeTab === 'business_case'&& <BusinessCaseDashboard />}
    </div>
  );
}
