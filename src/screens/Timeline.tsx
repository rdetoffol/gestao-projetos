import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { db } from '../db'
import type { Project } from '../types'
import { BAR, inp, btn, btn2 } from '../ui'

const ZOOM = { Semanas: 10, Meses: 4, Sprints: 5 } as const
export default function Timeline({ pid, setPid, projects }: { pid: string; setPid: (s: string) => void; projects: Project[] }) {
  const p = projects.find(x => x.id === pid)
  const macros = useLiveQuery(() => db.macroActivities.where('projectId').equals(pid).sortBy('order'), [pid]) ?? []
  const tasks = useLiveQuery(() => db.tasks.where('projectId').equals(pid).toArray(), [pid]) ?? []
  const [z, setZ] = useState<keyof typeof ZOOM>('Sprints'), [open, setOpen] = useState<Set<string>>(new Set())
  if (!p) return null
  const s = +new Date(p.startDatePlanned), e = +new Date(p.endDatePlanned), n = ZOOM[z]
  const pct = (d: string) => Math.max(0, Math.min(100, (+new Date(d) - s) / (e - s) * 100))
  const today = (Date.now() - s) / (e - s) * 100
  const label = (i: number) => z === 'Sprints' ? `S${12 + i}` : z === 'Semanas' ? `Sem ${i + 1}` : new Date(s + i * (e - s) / n).toLocaleDateString('pt-BR', { month: 'short' })
  const count = (st: string) => macros.filter(m => m.status === st).length
  const rows = macros.flatMap(m => [{ k: m.id, m, t: undefined as undefined | (typeof tasks)[number], i: 0, c: 1 },
    ...(open.has(m.id) ? tasks.filter(t => t.macroActivityId === m.id).map((t, i, a) => ({ k: t.id, m, t, i, c: a.length })) : [])])
  const grid = <div className="pointer-events-none absolute inset-0 flex">{Array.from({ length: n }, (_, i) => <div key={i} className="flex-1 border-l border-outline-variant/40" />)}</div>
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <select value={pid} onChange={ev => setPid(ev.target.value)} className={inp + ' !mt-0 w-64 font-semibold'}>{projects.map(x => <option key={x.id} value={x.id}>{x.id} — {x.title}</option>)}</select>
      <div className="ml-auto flex gap-1">{(Object.keys(ZOOM) as (keyof typeof ZOOM)[]).map(k => <button key={k} className={z === k ? btn : btn2} onClick={() => setZ(k)}>{k}</button>)}</div></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[['Concluídas', 'Concluído', 'text-primary'], ['Em Execução', 'No Prazo', 'text-secondary'], ['Em Risco', 'Em Risco', 'text-tertiary-container'], ['Atrasadas', 'Atrasado', 'text-error']].map(([l, st, c]) =>
      <div key={l} className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-3"><p className="text-xs text-on-surface-variant">{l}</p><p className={`font-headline text-2xl font-bold ${c}`}>{count(st)}</p></div>)}</div>
    <div className="flex overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container-lowest">
      <div className="w-64 shrink-0 border-r border-outline-variant/40"><div className="h-10 bg-surface-container-low p-2 text-xs font-bold uppercase">WBS</div>
        {rows.map(r => <div key={r.k} className="flex h-10 items-center border-t border-outline-variant/30 px-2 text-xs" style={{ paddingLeft: r.t ? 28 : 8 }}>
          {r.t ? <span className="truncate">{r.t.id} {r.t.title}</span> : <button className="flex items-center gap-1 truncate font-semibold" onClick={() => setOpen(o => { const x = new Set(o); x.has(r.m.id) ? x.delete(r.m.id) : x.add(r.m.id); return x })}>
            {open.has(r.m.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}{r.m.title}</button>}</div>)}</div>
      <div className="flex-1 overflow-x-auto"><div className="relative min-w-[720px]">
        <div className="relative flex h-10 bg-surface-container-low">{Array.from({ length: n }, (_, i) => <div key={i} className="flex-1 border-l border-outline-variant/40 p-2 text-xs font-bold">{label(i)}</div>)}</div>
        {rows.map(r => {
          const a = pct(r.m.startDate), b = pct(r.m.endDate), w = b - a, seg = w / r.c
          return <div key={r.k} className="relative h-10 border-t border-outline-variant/30">{grid}
            {r.t ? <div className={`absolute top-3 h-4 rounded ${r.t.status === 'Concluído' ? 'bg-secondary' : r.t.status === 'Em Andamento' ? 'bg-primary-container' : r.t.status === 'Impedimento' ? 'bg-error' : 'border-2 border-outline'}`} style={{ left: `${a + r.i * seg}%`, width: `${seg}%` }} />
              : <><div className="absolute top-2 h-6 rounded border-2 border-primary/60" style={{ left: `${a}%`, width: `${w}%` }}><div className={`h-full rounded-sm ${BAR[r.m.status]}`} style={{ width: `${r.m.progress}%` }} /></div>
                <div className="absolute top-3.5 h-3 w-3 rotate-45 bg-tertiary" style={{ left: `calc(${b}% - 6px)` }} /></>}</div>
        })}
        {today >= 0 && today <= 100 && <div className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-error" style={{ left: `${today}%` }}>
          <span className="absolute -left-1 top-1 h-2.5 w-2.5 animate-ping rounded-full bg-error" /><span className="absolute -left-4 top-5 rounded bg-error px-1 text-[10px] text-on-error">Hoje</span></div>}
      </div></div></div></div>
}
