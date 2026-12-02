import { useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { db, recalc } from '../db'
import type { DetailedTask } from '../types'
import { Avatar, btn, btn2, toast } from '../ui'

function Card({ t }: { t: DetailedTask }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: t.id })
  return <div ref={setNodeRef} {...listeners} {...attributes} style={{ transform: transform ? `translate3d(${transform.x}px,${transform.y}px,0)` : undefined, opacity: isDragging ? 0.6 : 1, touchAction: 'none' }}
    className="cursor-grab rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-3 text-sm shadow-sm">
    <div className="flex justify-between text-xs"><span className="font-mono text-primary">{t.id}</span><span className="rounded-full bg-primary-fixed px-2 font-semibold text-on-primary-fixed">{t.storyPoints} pts</span></div>
    <p className="my-1 font-medium">{t.title}</p><div className="flex items-center justify-between text-xs text-outline"><span>{t.priority}</span><Avatar i={t.assignee.initials} /></div></div>
}
function Zone({ id, className = '', children }: { id: string; className?: string; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return <div ref={setNodeRef} className={`${className} ${isOver ? 'ring-2 ring-primary' : ''}`}>{children}</div>
}

export default function Sprints() {
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? []
  const sprints = useLiveQuery(() => db.sprints.toArray(), []) ?? []
  const macros = useLiveQuery(() => db.macroActivities.toArray(), []) ?? []
  const [v, setV] = useState<'plan' | 'kanban'>('plan')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  async function end(e: DragEndEvent) {
    if (!e.over) return
    const t = tasks.find(x => x.id === String(e.active.id)), to = String(e.over.id)
    if (!t) return
    if (v === 'plan') { await db.tasks.update(t.id, { sprintId: to === 'backlog' ? null : to }); toast(`${t.id} → ${to === 'backlog' ? 'Backlog' : to.replace('sprint-', 'Sprint ')}`) }
    else { await db.tasks.update(t.id, { status: to as DetailedTask['status'] }); await recalc(t.projectId) }
  }
  const backlog = tasks.filter(t => !t.sprintId), active = sprints.find(s => s.status === 'Ativa')
  const groups = [...new Set(backlog.map(t => t.projectId + '|' + t.macroActivityId))]
  const COLS: DetailedTask['status'][] = ['A Fazer', 'Em Andamento', 'Impedimento', 'Concluído']
  return <div className="space-y-4">
    <div className="flex items-center gap-2"><h2 className="mr-auto text-2xl font-bold">Sprints & Backlog</h2>
      <button className={v === 'plan' ? btn : btn2} onClick={() => setV('plan')}>Planejamento (Split-View)</button>
      <button className={v === 'kanban' ? btn : btn2} onClick={() => setV('kanban')}>Quadro Kanban (Sprint Atual)</button></div>
    <DndContext sensors={sensors} onDragEnd={end}>
      {v === 'plan' ? <div className="grid gap-4 lg:grid-cols-2">
        <Zone id="backlog" className="min-h-[300px] space-y-4 rounded-2xl bg-surface-container-low p-4">
          <h3 className="font-bold">Backlog <span className="text-sm font-normal text-outline">({backlog.length})</span></h3>
          {groups.map(g => { const [pj, mc] = g.split('|'); return <div key={g} className="space-y-2"><p className="text-xs font-semibold uppercase text-on-surface-variant">{pj} • {macros.find(m => m.id === mc)?.title}</p>
            {backlog.filter(t => t.projectId === pj && t.macroActivityId === mc).map(t => <Card key={t.id} t={t} />)}</div> })}
        </Zone>
        <div className="space-y-4">{sprints.map(s => {
          const list = tasks.filter(t => t.sprintId === s.id), used = list.reduce((a, t) => a + t.storyPoints, 0), pct = Math.round(used / s.maxPoints * 100)
          return <Zone key={s.id} id={s.id} className="space-y-2 rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-4">
            <div className="flex items-center justify-between"><h3 className="font-bold">{s.name} <span className="text-xs font-normal text-outline">{s.periodLabel} • {s.status}</span></h3><span className={`text-sm font-semibold ${pct > 100 ? 'text-error' : ''}`}>{used} / {s.maxPoints} pts</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-container-high"><div className={`h-full ${pct > 100 ? 'bg-error' : 'bg-primary'}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
            {list.map(t => <Card key={t.id} t={t} />)}{!list.length && <p className="py-4 text-center text-xs text-outline">Arraste tarefas do backlog para cá</p>}</Zone>
        })}</div></div>
        : <div className="grid gap-4 md:grid-cols-4">{COLS.map(c => <Zone key={c} id={c} className={`min-h-[300px] space-y-2 rounded-2xl p-3 ${c === 'Impedimento' ? 'bg-error-container/50 border border-error/40' : 'bg-surface-container-low'}`}>
          <h3 className={`text-sm font-bold ${c === 'Impedimento' ? 'text-error' : ''}`}>{c}</h3>
          {tasks.filter(t => t.sprintId === active?.id && t.status === c).map(t => <Card key={t.id} t={t} />)}</Zone>)}</div>}
    </DndContext>
  </div>
}
