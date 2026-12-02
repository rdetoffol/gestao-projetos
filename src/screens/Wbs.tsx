import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronDown, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { db, recalc } from '../db'
import type { Project, PStatus } from '../types'
import { Avatar, Badge, Bar, btn, btn2, fmt, FormModal, inp, toast } from '../ui'

const FILTERS = ['Todas', 'No Prazo', 'Em Risco', 'Concluídas']
export default function Wbs({ pid, setPid, projects, q }: { pid: string; setPid: (s: string) => void; projects: Project[]; q: string }) {
  const p = projects.find(x => x.id === pid)
  const macros = useLiveQuery(() => db.macroActivities.where('projectId').equals(pid).sortBy('order'), [pid]) ?? []
  const tasks = useLiveQuery(() => db.tasks.where('projectId').equals(pid).toArray(), [pid]) ?? []
  const [col, setCol] = useState<Set<string>>(new Set()), [f, setF] = useState('Todas'), [m, setM] = useState<'' | 'macro' | 'task'>(''), [ed, setEd] = useState<{ k: 'macro' | 'task'; id: string } | null>(null)
  if (!p) return <p className="text-on-surface-variant">Selecione um projeto.</p>
  const days = Math.ceil((+new Date(p.endDatePlanned) - Date.now()) / 864e5)
  const done = tasks.filter(t => t.status === 'Concluído').length
  const shown = macros.filter(x => f === 'Todas' || (f === 'Concluídas' ? x.status === 'Concluído' : x.status === f))
  const toggle = (id: string) => setCol(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const card = 'rounded-2xl bg-surface-container-lowest p-4 border border-outline-variant/40'
  const C = 2 * Math.PI * 40
  const del = async (k: 'macro' | 'task', id: string) => {
    if (!confirm(k === 'macro' ? 'Excluir esta atividade e todas as suas tarefas?' : 'Excluir esta tarefa?')) return
    if (k === 'macro') { await db.tasks.where('macroActivityId').equals(id).delete(); await db.macroActivities.delete(id) } else await db.tasks.delete(id)
    await recalc(pid); toast('Item excluído')
  }
  const act = (k: 'macro' | 'task', id: string) => <td className="whitespace-nowrap p-3" onClick={ev => ev.stopPropagation()}>
    <button title="Editar" onClick={() => setEd({ k, id })} className="p-1 text-on-surface-variant hover:text-primary"><Pencil size={14} /></button>
    <button title="Excluir" onClick={() => del(k, id)} className="p-1 text-on-surface-variant hover:text-error"><Trash2 size={14} /></button></td>
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center gap-3">
      <select value={pid} onChange={e => setPid(e.target.value)} className={inp + ' !mt-0 w-64 font-semibold'}>{projects.map(x => <option key={x.id} value={x.id}>{x.id} — {x.title}</option>)}</select>
      <Badge s={p.status} />
      <div className="ml-auto flex gap-2"><button className={btn2} onClick={() => setM('macro')}>+ Nova Atividade Macro</button><button className={btn} onClick={() => setM('task')}>+ Nova Tarefa</button></div>
    </div>
    <div className="grid gap-4 md:grid-cols-4">
      <div className={card + ' flex items-center gap-4'}><svg width="96" height="96" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#dce9ff" strokeWidth="10" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="#004ac6" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${C * p.progress / 100} ${C}`} transform="rotate(-90 50 50)" />
        <text x="50" y="56" textAnchor="middle" className="fill-on-surface text-xl font-bold">{p.progress}%</text></svg><p className="text-sm font-semibold">Progresso Geral</p></div>
      <div className={card}><p className="text-xs text-on-surface-variant">Datas Limites</p><p className="mt-1 text-sm">{fmt(p.startDatePlanned)} → {fmt(p.endDatePlanned)}</p><p className={`mt-2 font-headline text-2xl font-bold ${days < 0 ? 'text-error' : 'text-primary'}`}>{days < 0 ? `${-days} dias de atraso` : `${days} dias restantes`}</p></div>
      <div className={card}><p className="text-xs text-on-surface-variant">Tarefas</p><p className="font-headline text-3xl font-bold">{done}/{tasks.length}</p><p className="text-xs text-outline">concluídas</p></div>
      <div className={card}><p className="text-xs text-on-surface-variant">Responsável / Tech Lead</p><p className="mt-2 flex items-center gap-2 font-semibold"><Avatar i={p.developer.initials} />{p.developer.name}</p><p className="mt-1 text-xs text-outline">Analista: {p.analyst.name}</p></div>
    </div>
    <div className="flex flex-wrap gap-2">{FILTERS.map(x => <button key={x} onClick={() => setF(x)} className={`rounded-full px-3 py-1 text-xs font-medium ${f === x ? 'bg-primary text-on-primary' : 'bg-surface-container'}`}>{x}</button>)}
      <button className={btn2 + ' ml-auto !py-1 text-xs'} onClick={() => setCol(new Set())}>Expandir Tudo</button>
      <button className={btn2 + ' !py-1 text-xs'} onClick={() => setCol(new Set(macros.map(x => x.id)))}>Recolher Tudo</button></div>
    <div className="overflow-x-auto rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"><table className="w-full min-w-[820px] text-sm">
      <thead className="bg-surface-container-low text-left text-xs uppercase text-on-surface-variant"><tr>{['Item', 'Sprint', 'Pts', 'Responsável', 'Status', 'Progresso', ''].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead>
      <tbody>
        <tr className="bg-primary-fixed/50 font-bold"><td className="p-3">{p.id} — {p.title}</td><td /><td className="p-3">{p.totalStoryPoints}</td><td className="p-3">{p.developer.name}</td><td className="p-3"><Badge s={p.status} /></td><td className="w-40 p-3"><Bar v={p.progress} s={p.status} /></td><td /></tr>
        {shown.map(x => {
          const ts = tasks.filter(t => t.macroActivityId === x.id && t.title.toLowerCase().includes(q.toLowerCase()))
          return [<tr key={x.id} className="cursor-pointer border-t border-outline-variant/40 bg-surface-container-low/60 font-semibold" onClick={() => toggle(x.id)}>
            <td className="p-3 pl-6"><span className="flex items-center gap-1">{col.has(x.id) ? <ChevronRight size={16} /> : <ChevronDown size={16} />}{x.title}<span className="ml-2 text-xs font-normal text-outline">{ts.length} tarefas</span></span></td>
            <td /><td className="p-3">{x.totalPoints}</td><td className="p-3 text-xs font-normal">{x.team}</td><td className="p-3"><Badge s={x.status} /></td><td className="p-3"><Bar v={x.progress} s={x.status} /></td>{act('macro', x.id)}</tr>,
          ...(col.has(x.id) ? [] : ts.map(t => <tr key={t.id} className="border-t border-outline-variant/40">
            <td className="p-3 pl-12"><span className="mr-2 font-mono text-xs text-primary">{t.id}</span>{t.title}</td>
            <td className="p-3 text-xs">{t.sprintId ? t.sprintId.replace('sprint-', 'S') : 'Backlog'}</td><td className="p-3">{t.storyPoints}</td>
            <td className="p-3"><span className="flex items-center gap-2"><Avatar i={t.assignee.initials} />{t.assignee.name}</span></td><td className="p-3"><Badge s={t.status} /></td><td />{act('task', t.id)}</tr>))]
        })}
      </tbody></table></div>
    {m === 'macro' && <FormModal title="Nova Atividade Macro" onClose={() => setM('')} fields={[{ n: 'title', l: 'Título' }, { n: 'team', l: 'Equipe' }, { n: 's', l: 'Início', t: 'date' }, { n: 'e', l: 'Fim', t: 'date' }]}
      onSubmit={async v => { await db.macroActivities.add({ id: `macro-${Date.now()}`, projectId: pid, order: macros.length + 1, title: `${macros.length + 1}. ${v.title}`, startDate: v.s, endDate: v.e, totalPoints: 0, completedPoints: 0, team: v.team, status: 'No Prazo' as PStatus, progress: 0 }); toast('Atividade macro criada') }} />}
    {m === 'task' && macros.length > 0 && <FormModal title="Nova Tarefa" onClose={() => setM('')} fields={[{ n: 'title', l: 'Título' }, { n: 'macro', l: 'Atividade Macro', o: macros.map(x => x.title) }, { n: 'pts', l: 'Story Points', t: 'number' }, { n: 'who', l: 'Responsável' }, { n: 'pri', l: 'Prioridade', o: ['Baixa', 'Média', 'Alta'] }]}
      onSubmit={async v => {
        await db.tasks.add({ id: `TSK-${Date.now().toString().slice(-5)}`, macroActivityId: macros.find(x => x.title === v.macro)!.id, projectId: pid, sprintId: null, title: v.title, storyPoints: +v.pts, priority: v.pri as 'Alta', status: 'A Fazer', assignee: { name: v.who, initials: v.who.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase() } })
        await recalc(pid); toast('Tarefa criada')
      }} />}
    {ed?.k === 'macro' && (() => { const x = macros.find(y => y.id === ed.id); return x && <FormModal key={x.id} title="Editar Atividade Macro" onClose={() => setEd(null)}
      fields={[{ n: 'title', l: 'Título', v: x.title }, { n: 'team', l: 'Equipe', v: x.team }, { n: 's', l: 'Início', t: 'date', v: x.startDate }, { n: 'e', l: 'Fim', t: 'date', v: x.endDate }, { n: 'status', l: 'Status', o: ['No Prazo', 'Em Risco', 'Atrasado', 'Concluído'], v: x.status }]}
      onSubmit={async v => { await db.macroActivities.update(x.id, { title: v.title, team: v.team, startDate: v.s, endDate: v.e, status: v.status as PStatus }); toast('Atividade macro atualizada') }} /> })()}
    {ed?.k === 'task' && (() => { const x = tasks.find(y => y.id === ed.id); return x && <FormModal key={x.id} title={`Editar ${x.id}`} onClose={() => setEd(null)}
      fields={[{ n: 'title', l: 'Título', v: x.title }, { n: 'macro', l: 'Atividade Macro', o: macros.map(y => y.title), v: macros.find(y => y.id === x.macroActivityId)?.title }, { n: 'pts', l: 'Story Points', t: 'number', v: String(x.storyPoints) }, { n: 'who', l: 'Responsável', v: x.assignee.name }, { n: 'pri', l: 'Prioridade', o: ['Baixa', 'Média', 'Alta'], v: x.priority }, { n: 'status', l: 'Status', o: ['A Fazer', 'Em Andamento', 'Impedimento', 'Concluído'], v: x.status }]}
      onSubmit={async v => {
        await db.tasks.update(x.id, { title: v.title, macroActivityId: macros.find(y => y.title === v.macro)!.id, storyPoints: +v.pts, priority: v.pri as 'Alta', status: v.status as 'A Fazer', assignee: { name: v.who, initials: v.who.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() } })
        await recalc(pid); toast('Tarefa atualizada')
      }} /> })()}

  </div>
}
