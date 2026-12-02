import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { LayoutDashboard, ListTree, Columns3, CalendarRange, Bell, Search, Plus, Wifi, WifiOff } from 'lucide-react'
import { db, seed } from './db'
import { FormModal, toast } from './ui'
import Portfolio from './screens/Portfolio'
import Wbs from './screens/Wbs'
import Sprints from './screens/Sprints'
import Timeline from './screens/Timeline'

type Tab = 'portfolio' | 'wbs' | 'sprints' | 'timeline'
const TABS: [Tab, string, typeof Bell][] = [['portfolio', 'Portfólio', LayoutDashboard], ['wbs', 'Projetos (WBS)', ListTree], ['sprints', 'Sprints & Backlog', Columns3], ['timeline', 'Linha do Tempo', CalendarRange]]

export default function App() {
  const [tab, setTab] = useState<Tab>('portfolio'), [pid, setPid] = useState('PRJ-104'), [q, setQ] = useState('')
  const [modal, setModal] = useState(false), [on, setOn] = useState(navigator.onLine), [msg, setMsg] = useState('')
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? []
  useEffect(() => {
    seed()
    const u = () => setOn(navigator.onLine)
    const t = (e: Event) => { setMsg((e as CustomEvent<string>).detail); setTimeout(() => setMsg(''), 2500) }
    addEventListener('online', u); addEventListener('offline', u); addEventListener('toast', t)
    return () => { removeEventListener('online', u); removeEventListener('offline', u); removeEventListener('toast', t) }
  }, [])
  const nav = (k: Tab) => { setTab(k) }
  return <div className="min-h-screen bg-surface">
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-outline-variant bg-surface-container-lowest p-4 md:flex">
      <h1 className="mb-8 px-2 text-2xl font-extrabold text-primary">CronoAgile</h1>
      {TABS.map(([k, l, I]) => <button key={k} onClick={() => nav(k)} className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${tab === k ? 'bg-primary-fixed text-on-primary-fixed' : 'text-on-surface-variant hover:bg-surface-container'}`}><I size={18} />{l}</button>)}
    </aside>
    <div className="md:ml-64">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-outline-variant bg-surface-container-lowest/90 px-4 backdrop-blur">
        <div className="relative max-w-md flex-1"><Search size={16} className="absolute left-3 top-2.5 text-outline" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar projetos e tarefas..." className="w-full rounded-full bg-surface-container py-2 pl-9 pr-3 text-sm outline-none" /></div>
        <button onClick={() => setModal(true)} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-on-primary"><Plus size={16} />Novo Projeto</button>
        <button onClick={() => toast('Sem novas notificações')}><Bell size={18} className="text-on-surface-variant" /></button>
        <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${on ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`}>{on ? <Wifi size={12} /> : <WifiOff size={12} />}{on ? 'Online' : 'Offline'}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">EU</span>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b border-outline-variant p-2 md:hidden">{TABS.map(([k, l]) => <button key={k} onClick={() => nav(k)} className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${tab === k ? 'bg-primary text-on-primary' : 'bg-surface-container'}`}>{l}</button>)}</nav>
      <main className="p-4 md:p-6">
        {tab === 'portfolio' && <Portfolio projects={projects} q={q} onOpen={id => { setPid(id); setTab('wbs') }} />}
        {tab === 'wbs' && <Wbs pid={pid} setPid={setPid} projects={projects} q={q} />}
        {tab === 'sprints' && <Sprints />}
        {tab === 'timeline' && <Timeline pid={pid} setPid={setPid} projects={projects} />}
      </main>
    </div>
    {modal && <FormModal title="Novo Projeto" onClose={() => setModal(false)}
      fields={[{ n: 'title', l: 'Nome' }, { n: 'category', l: 'Categoria • Squad' }, { n: 'analyst', l: 'Analista' }, { n: 'developer', l: 'Desenvolvedor' }, { n: 'status', l: 'Status', o: ['No Prazo', 'Em Risco', 'Atrasado'] }, { n: 'period', l: 'Período', o: ['q2', 'q3', 'q4'] }, { n: 's', l: 'Início', t: 'date' }, { n: 'e', l: 'Fim', t: 'date' }]}
      onSubmit={async v => {
        const ini = (n: string) => n.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()
        const id = `PRJ-${100 + (await db.projects.count()) + 20}`
        await db.projects.add({ id, title: v.title, category: v.category, analyst: { name: v.analyst, initials: ini(v.analyst) }, developer: { name: v.developer, initials: ini(v.developer) }, status: v.status as 'No Prazo', progress: 0, startDatePlanned: v.s, endDatePlanned: v.e, period: v.period as 'q2', totalStoryPoints: 0 })
        toast(`Projeto ${id} criado`)
      }} />}
    {msg && <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-inverse-surface px-4 py-2 text-sm text-inverse-on-surface shadow-lg">{msg}</div>}
  </div>
}
