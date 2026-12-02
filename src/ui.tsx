import type { ReactNode } from 'react'
import { X } from 'lucide-react'
export const BADGE: Record<string, string> = {
  'No Prazo': 'bg-secondary-container text-on-secondary-container', 'Em Risco': 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  'Atrasado': 'bg-error-container text-on-error-container', 'Concluído': 'bg-primary-fixed text-on-primary-fixed-variant',
  'A Fazer': 'bg-surface-variant text-on-surface-variant', 'Em Andamento': 'bg-primary-fixed text-on-primary-fixed-variant', 'Impedimento': 'bg-error-container text-on-error-container' }
export const BAR: Record<string, string> = { 'No Prazo': 'bg-secondary', 'Em Risco': 'bg-tertiary-container', 'Atrasado': 'bg-error', 'Concluído': 'bg-primary' }
export const inp = 'mt-1 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface'
export const btn = 'bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-semibold hover:bg-primary-container transition'
export const btn2 = 'border border-outline-variant bg-surface-container-lowest rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface-container'
export const fmt = (d: string) => new Date(d + 'T00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
export const toast = (m: string) => window.dispatchEvent(new CustomEvent('toast', { detail: m }))
export const Badge = ({ s }: { s: string }) => <span className={`px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${BADGE[s]}`}>{s}</span>
export const Bar = ({ v, s }: { v: number; s: string }) => <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden"><div className={`h-full ${BAR[s] ?? 'bg-primary'}`} style={{ width: `${v}%` }} /></div>
export const Avatar = ({ i }: { i: string }) => <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-bold">{i}</span>
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 p-4" onClick={onClose}>
    <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-xl" onClick={e => e.stopPropagation()}>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose}><X size={18} /></button></div>{children}</div></div>
}
export type Field = { n: string; l: string; t?: string; o?: string[]; v?: string }
export function FormModal({ title, fields, onSubmit, onClose }: { title: string; fields: Field[]; onSubmit: (v: Record<string, string>) => void | Promise<void>; onClose: () => void }) {
  return <Modal title={title} onClose={onClose}>
    <form className="space-y-3" onSubmit={async e => { e.preventDefault(); await onSubmit(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>); onClose() }}>
      {fields.map(f => <label key={f.n} className="block text-xs font-medium text-on-surface-variant">{f.l}
        {f.o ? <select name={f.n} defaultValue={f.v} className={inp}>{f.o.map(o => <option key={o}>{o}</option>)}</select>
          : <input required name={f.n} type={f.t ?? 'text'} defaultValue={f.v} className={inp} />}</label>)}
      <button className={btn + ' w-full'}>Salvar</button></form></Modal>
}
