'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Clock3, Download, FolderKanban, LayoutDashboard, RotateCcw, Search } from 'lucide-react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Mission = {
  id: number
  domaine: string
  tache: string
  remarques: string
  aRealiser: string
  qui: string
  frequence: string
  echeance: string
  statut: 'Conforme' | 'Partiellement conforme' | 'Non conforme' | 'Non évalué'
  priorite: 'Haute' | 'Moyenne' | 'Basse'
}

const initialMissions: Mission[] = [
  { id: 1, domaine: 'Anamnèse du résident', tache: "Mise en place d'un système d'anamnèse est effectif", remarques: '', aRealiser: 'OUI', qui: 'AN', frequence: '', echeance: '', statut: 'Conforme', priorite: 'Haute' },
  { id: 2, domaine: 'Anamnèse du résident', tache: 'Implantation du système Adoxia', remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Moyenne' },
  { id: 3, domaine: 'Suivi', tache: "Mise en place d'un système de gestion des plaintes", remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Moyenne' },
  { id: 4, domaine: 'Politique alimentaire', tache: "Définition d'une politique alimentaire sur base du fréquentiel", remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
  { id: 5, domaine: 'Politique alimentaire', tache: "Définition d'un coût journée par prestation", remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
  { id: 6, domaine: 'Gestion', tache: 'Procédure de planification des repas définie et appliquée', remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
  { id: 7, domaine: 'Gestion', tache: "Procédure d'inventaire hebdomadaire respectée", remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
  { id: 8, domaine: 'Suivi qualité', tache: "Suivi du bon respect de l'ensemble des procédures", remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
  { id: 9, domaine: 'Suivi qualité', tache: 'Check avant service réalisé', remarques: 'Compliance', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Partiellement conforme', priorite: 'Moyenne' },
  { id: 10, domaine: 'Service', tache: "Le portionnement par service fait l'objet d'une procédure établie", remarques: '', aRealiser: 'OUI', qui: 'AN', frequence: '', echeance: '', statut: 'Partiellement conforme', priorite: 'Moyenne' },
  { id: 11, domaine: 'Ressources humaines', tache: 'Fiches de postes', remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
  { id: 12, domaine: 'Formation continue', tache: 'Un plan de formation continue est établi', remarques: '', aRealiser: 'NON', qui: '', frequence: '', echeance: '', statut: 'Non évalué', priorite: 'Haute' },
]

const statusOptions: Mission['statut'][] = ['Conforme', 'Partiellement conforme', 'Non conforme', 'Non évalué']
const priorityOptions: Mission['priorite'][] = ['Haute', 'Moyenne', 'Basse']
const whoOptions = ['', 'DIRECTION', 'CHEF', 'AN']
const frequencyOptions = ['', 'JOUR', 'SEMAINE', 'MOIS']

const statusClass = {
  Conforme: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Partiellement conforme': 'bg-amber-50 text-amber-700 border-amber-200',
  'Non conforme': 'bg-rose-50 text-rose-700 border-rose-200',
  'Non évalué': 'bg-slate-100 text-slate-700 border-slate-200',
}

const priorityClass = {
  Haute: 'bg-rose-100 text-rose-700',
  Moyenne: 'bg-amber-100 text-amber-700',
  Basse: 'bg-sky-100 text-sky-700',
}

const statusValue = { Conforme: 100, 'Partiellement conforme': 60, 'Non conforme': 15, 'Non évalué': 0 }
const chartColors = ['#0f172a', '#10b981', '#f59e0b', '#e11d48']

function cx(...vals: Array<string | undefined | false>) { return vals.filter(Boolean).join(' ') }
function Badge({ children, className = '' }: { children: React.ReactNode; className?: string }) { return <span className={cx('inline-flex rounded-full px-3 py-1 text-xs font-medium', className)}>{children}</span> }
function SelectField({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) { return <select value={value} onChange={(e)=>onChange(e.target.value)} className="h-10 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-slate-400">{options.map(o=><option key={o||'none'} value={o}>{o||'Non défini'}</option>)}</select> }
function Card({ title, value, hint, icon: Icon }: { title: string; value: string | number; hint: string; icon: React.ElementType }) { return <div className="rounded-[28px] bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-4"><div><p className="text-sm text-slate-500">{title}</p><p className="mt-2 text-3xl font-semibold">{value}</p><p className="mt-1 text-xs text-slate-500">{hint}</p></div><div className="rounded-2xl bg-slate-100 p-3 text-slate-700"><Icon className="h-5 w-5" /></div></div></div> }

function exportToCsv(rows: Mission[]) {
  const headers = ['Domaine','Tâche','Remarques','A réaliser','Qui','Fréquence','Échéance','Statut','Priorité']
  const csv = [headers.join(';'), ...rows.map(r => [r.domaine,r.tache,r.remarques,r.aRealiser,r.qui,r.frequence,r.echeance,r.statut,r.priorite].map(v => `"${String(v).replaceAll('"','""')}"`).join(';'))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'missions_application.csv'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function Page() {
  const [missions, setMissions] = useState<Mission[]>(initialMissions)
  const [selectedMissionId, setSelectedMissionId] = useState(1)
  const [search, setSearch] = useState('')
  const [domainFilter, setDomainFilter] = useState('Tous')
  const [statusFilter, setStatusFilter] = useState('Tous')
  const [priorityFilter, setPriorityFilter] = useState('Toutes')

  useEffect(() => { const saved = window.localStorage.getItem('mission-enterprise-app'); if (saved) setMissions(JSON.parse(saved)) }, [])
  useEffect(() => { window.localStorage.setItem('mission-enterprise-app', JSON.stringify(missions)) }, [missions])

  const selectedMission = useMemo(() => missions.find(m => m.id === selectedMissionId) ?? missions[0], [missions, selectedMissionId])
  const domains = useMemo(() => ['Tous', ...Array.from(new Set(missions.map(m => m.domaine)))], [missions])

  const filteredMissions = useMemo(() => missions.filter(item => {
    const text = [item.domaine, item.tache, item.remarques, item.qui, item.frequence, item.echeance].join(' ').toLowerCase()
    return text.includes(search.toLowerCase()) && (domainFilter === 'Tous' || item.domaine === domainFilter) && (statusFilter === 'Tous' || item.statut === statusFilter) && (priorityFilter === 'Toutes' || item.priorite === priorityFilter)
  }), [missions, search, domainFilter, statusFilter, priorityFilter])

  const globalStats = useMemo(() => {
    const total = missions.length
    const conformes = missions.filter(m => m.statut === 'Conforme').length
    const partielles = missions.filter(m => m.statut === 'Partiellement conforme').length
    const nonConformes = missions.filter(m => m.statut === 'Non conforme').length
    const nonEvaluees = missions.filter(m => m.statut === 'Non évalué').length
    const hautePriorite = missions.filter(m => m.priorite === 'Haute' && m.statut !== 'Conforme').length
    const renseignees = missions.filter(m => m.qui || m.echeance || m.frequence).length
    const avancement = Math.round(missions.reduce((sum, m) => sum + statusValue[m.statut], 0) / total)
    return { total, conformes, partielles, nonConformes, nonEvaluees, hautePriorite, renseignees, avancement }
  }, [missions])

  const domainChart = useMemo(() => domains.filter(d=>d!=='Tous').map(domaine => {
    const items = missions.filter(m => m.domaine === domaine)
    return { domaine, score: Math.round(items.reduce((sum, m) => sum + statusValue[m.statut], 0) / items.length) }
  }), [missions, domains])

  const statusChart = useMemo(() => [
    { name: 'Conformes', value: globalStats.conformes },
    { name: 'Partielles', value: globalStats.partielles },
    { name: 'Non conformes', value: globalStats.nonConformes },
    { name: 'Non évaluées', value: globalStats.nonEvaluees },
  ], [globalStats])

  const urgentMissions = useMemo(() => missions.filter(m => m.priorite === 'Haute' && m.statut !== 'Conforme'), [missions])
  const updateMission = (id: number, key: keyof Mission, value: string) => setMissions(current => current.map(m => m.id === id ? { ...m, [key]: value } : m))
  const resetData = () => { setMissions(initialMissions); setSelectedMissionId(1); window.localStorage.removeItem('mission-enterprise-app') }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[280px,1fr]">
        <aside className="hidden border-r border-slate-200 bg-white lg:block">
          <div className="flex h-full flex-col p-5">
            <div className="mb-8 flex items-center gap-3 px-2 pt-2">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-white"><FolderKanban className="h-5 w-5" /></div>
              <div><p className="text-xs uppercase tracking-[0.2em] text-slate-400">Mission Suite</p><h1 className="text-lg font-semibold">Pilotage opérationnel</h1></div>
            </div>
            <div className="mt-auto rounded-3xl bg-slate-900 p-5 text-white"><p className="text-sm text-slate-300">Avancement global</p><p className="mt-2 text-3xl font-semibold">{globalStats.avancement}%</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white" style={{ width: `${globalStats.avancement}%` }} /></div></div>
          </div>
        </aside>
        <main className="p-4 md:p-6 xl:p-8">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-7xl space-y-6">
            <div className="rounded-[28px] bg-white p-5 shadow-sm md:p-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Application métier</div><h2 className="text-2xl font-semibold md:text-3xl">Centre de pilotage des missions</h2><p className="mt-1 text-sm text-slate-500">Une interface exploitable comme une vraie application de gestion.</p></div>
                <div className="flex flex-wrap gap-2"><button onClick={() => exportToCsv(missions)} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"><span className="inline-flex items-center gap-2"><Download className="h-4 w-4" />Exporter</span></button><button onClick={resetData} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"><span className="inline-flex items-center gap-2"><RotateCcw className="h-4 w-4" />Réinitialiser</span></button></div>
              </div>
              <div className="mt-4 grid gap-3 lg:grid-cols-[1.3fr,0.7fr,0.7fr,0.7fr,0.7fr]">
                <div className="relative lg:col-span-1"><Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" /><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Rechercher une mission..." className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-slate-400" /></div>
                <SelectField value={domainFilter} onChange={setDomainFilter} options={domains} />
                <SelectField value={statusFilter} onChange={setStatusFilter} options={['Tous', ...statusOptions]} />
                <SelectField value={priorityFilter} onChange={setPriorityFilter} options={['Toutes', ...priorityOptions]} />
                <div className="flex items-center justify-end text-sm text-slate-500">{filteredMissions.length} résultat(s)</div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card title="Avancement" value={`${globalStats.avancement}%`} hint="score moyen" icon={LayoutDashboard} />
              <Card title="Missions conformes" value={globalStats.conformes} hint="validées" icon={CheckCircle2} />
              <Card title="Haute priorité" value={globalStats.hautePriorite} hint="à traiter" icon={AlertTriangle} />
              <Card title="Fiches renseignées" value={globalStats.renseignees} hint="avec responsable ou échéance" icon={Clock3} />
            </div>
            <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
              <div className="space-y-6">
                <div className="rounded-[28px] bg-white shadow-sm"><div className="p-6 pb-0"><h3 className="text-lg font-semibold">Performance par domaine</h3></div><div className="h-[320px] p-4"><ResponsiveContainer width="100%" height="100%"><BarChart data={domainChart}><XAxis dataKey="domaine" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} width={36} /><Tooltip /><Bar dataKey="score" radius={[10,10,0,0]} fill="#0f172a" /></BarChart></ResponsiveContainer></div></div>
                <div className="rounded-[28px] bg-white shadow-sm"><div className="p-6 pb-0"><h3 className="text-lg font-semibold">Registre des missions</h3></div><div className="space-y-3 p-4">{filteredMissions.map(mission => <motion.div key={mission.id} layout className="rounded-3xl border border-slate-200 bg-white p-4"><div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between"><div className="min-w-0 flex-1"><div className="mb-2 flex flex-wrap items-center gap-2"><Badge className="bg-slate-100 text-slate-700">{mission.domaine}</Badge><Badge className={cx('border', statusClass[mission.statut])}>{mission.statut}</Badge><Badge className={priorityClass[mission.priorite]}>{mission.priorite}</Badge></div><button className="text-left" onClick={()=>setSelectedMissionId(mission.id)}><p className="text-base font-semibold text-slate-900 hover:underline">{mission.tache}</p></button><p className="mt-2 text-sm text-slate-500">{mission.remarques || 'Aucune remarque renseignée.'}</p></div><div className="grid gap-2 sm:grid-cols-2 xl:w-[360px]"><SelectField value={mission.statut} onChange={(value)=>updateMission(mission.id,'statut',value)} options={statusOptions} /><SelectField value={mission.priorite} onChange={(value)=>updateMission(mission.id,'priorite',value)} options={priorityOptions} /><SelectField value={mission.qui} onChange={(value)=>updateMission(mission.id,'qui',value)} options={whoOptions} /><button onClick={()=>setSelectedMissionId(mission.id)} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">Ouvrir la fiche</button></div></div></motion.div>)}</div></div>
              </div>
              <div className="space-y-6">
                <div className="rounded-[28px] bg-white shadow-sm"><div className="p-6 pb-0"><h3 className="text-lg font-semibold">Répartition des statuts</h3></div><div className="h-[280px] p-4"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusChart} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>{statusChart.map((entry,index)=><Cell key={entry.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></div>
                <div className="rounded-[28px] bg-white p-6 shadow-sm"><h3 className="text-lg font-semibold">Actions prioritaires</h3><div className="mt-4 space-y-3">{urgentMissions.map(mission => <button key={mission.id} onClick={()=>setSelectedMissionId(mission.id)} className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-200 p-3 text-left"><div><p className="text-sm font-medium text-slate-800">{mission.tache}</p><p className="mt-1 text-xs text-slate-500">{mission.domaine}</p></div></button>)}</div></div>
                <div className="rounded-[28px] bg-white p-6 shadow-sm"><h3 className="text-lg font-semibold">Fiche active</h3><div className="mt-4"><div className="mb-2 flex flex-wrap gap-2"><Badge className="bg-slate-100 text-slate-700">{selectedMission.domaine}</Badge><Badge className={cx('border', statusClass[selectedMission.statut])}>{selectedMission.statut}</Badge></div><h4 className="text-lg font-semibold">{selectedMission.tache}</h4></div><div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm"><div className="flex items-center justify-between gap-4"><span className="text-slate-500">Responsable</span><span className="font-medium text-slate-800">{selectedMission.qui || 'Non défini'}</span></div><div className="flex items-center justify-between gap-4"><span className="text-slate-500">Fréquence</span><span className="font-medium text-slate-800">{selectedMission.frequence || 'Non définie'}</span></div><div className="flex items-center justify-between gap-4"><span className="text-slate-500">Échéance</span><span className="font-medium text-slate-800">{selectedMission.echeance || 'Non définie'}</span></div></div><div className="mt-4 grid gap-3"><SelectField value={selectedMission.statut} onChange={(value)=>updateMission(selectedMission.id,'statut',value)} options={statusOptions} /><SelectField value={selectedMission.priorite} onChange={(value)=>updateMission(selectedMission.id,'priorite',value)} options={priorityOptions} /><SelectField value={selectedMission.qui} onChange={(value)=>updateMission(selectedMission.id,'qui',value)} options={whoOptions} /><SelectField value={selectedMission.frequence} onChange={(value)=>updateMission(selectedMission.id,'frequence',value)} options={frequencyOptions} /><input value={selectedMission.echeance} onChange={(e)=>updateMission(selectedMission.id,'echeance',e.target.value)} placeholder="Ex. 30/06/2026" className="h-10 rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-slate-400" /><textarea value={selectedMission.remarques} onChange={(e)=>updateMission(selectedMission.id,'remarques',e.target.value)} placeholder="Saisir une note opérationnelle..." className="min-h-[140px] rounded-2xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-slate-400" /></div></div>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  )
}
