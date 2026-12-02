import { useState } from 'react'
import { Download, SearchX } from 'lucide-react'
import type { Project } from '../types'
import { Avatar, Badge, Bar, btn2, fmt, inp, toast } from '../ui'

export default function Portfolio({ projects, q, onOpen }: { projects: Project[]; q: string; onOpen: (id: string) => void }) {
  const [t, setT] = useState(''), [an, setAn] = useState(''), [st, setSt] = useState(''), [pe, setPe] = useState('')
  const analysts = [...new Set(projects.map(p => p.analyst.name))]
  const match = (p: Project, s: string) => [p.id, p.title, p.category].join(' ').toLowerCase().includes(s.toLowerCase())
  const list = projects.filter(p => match(p, q) && match(p, t) && (!an || p.analyst.name === an) && (!st || p.status === st) && (!pe || p.period === pe))
  const active = projects.filter(p => p.status !== 'Concluído'), n = (s: string) => projects.filter(p => p.status === s).length
  const onTime = active.length ? Math.round(n('No Prazo') / active.length * 100) : 0
  const exportCsv = () => {
    const rows = [['ID', 'Projeto', 'Analista', 'Desenvolvedor', 'Status', 'Progresso', 'Início', 'Fim'], ...list.map(p => [p.id, p.title, p.analyst.name, p.developer.name, p.status, p.progress + '%', p.startDatePlanned, p.endDatePlanned])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(c => `"${c}"`).join(';')).join('\n')], { type: 'text/csv' }))
    a.download = 'portfolio.csv'; a.click(); toast('CSV exportado')
  }
  const card = 'rounded-2xl bg-surface-container-lowest p-4 shadow-sm border border-outline-variant/40'
  return <div className="space-y-5">
    <h2 className="text-2xl font-bold">Portfólio de Projetos</h2>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div className={card}><p className="text-xs text-on-surface-variant">Projetos Ativos</p><p className="font-headline text-3xl font-bold">{active.length}</p>
        <svg viewBox="0 0 100 24" className="mt-2 h-6 w-full"><polyline fill="none" stroke="#2563eb" strokeWidth="2" points="0,20 20,16 40,18 60,9 80,11 100,3" /></svg></div>
      <div className={card}><p className="text-xs text-on-surface-variant">No Prazo</p><p className="font-headline text-3xl font-bold text-secondary">{n('No Prazo')}</p>
        <div className="relative mt-2"><Bar v={onTime} s="No Prazo" /><span className="absolute -top-1 h-4 w-0.5 bg-on-surface" style={{ left: '65%' }} /></div><p className="mt-1 text-xs text-outline">{onTime}% • meta 65%</p></div>
      <div className={card}><p className="text-xs text-on-surface-variant">Em Risco</p><p className="font-headline text-3xl font-bold text-tertiary-container">{n('Em Risco')}</p></div>
      <div className={card}><p className="text-xs text-on-surface-variant">Atrasados</p><p className="font-headline text-3xl font-bold text-error">{n('Atrasado')}</p></div>
    </div>
    <div className="flex flex-wrap items-end gap-3">
      <input value={t} onChange={e => setT(e.target.value)} placeholder="Filtrar por texto" className={inp + ' !mt-0 w-52'} />
      <select value={an} onChange={e => setAn(e.target.value)} className={inp + ' !mt-0 w-44'}><option value="">Responsável</option>{analysts.map(a => <option key={a}>{a}</option>)}</select>
      <select value={st} onChange={e => setSt(e.target.value)} className={inp + ' !mt-0 w-36'}><option value="">Status</option>{['No Prazo', 'Em Risco', 'Atrasado'].map(a => <option key={a}>{a}</option>)}</select>
      <select value={pe} onChange={e => setPe(e.target.value)} className={inp + ' !mt-0 w-28'}><option value="">Período</option><option value="q2">Q2</option><option value="q3">Q3</option></select>
      <button onClick={exportCsv} className={btn2 + ' ml-auto flex items-center gap-1'}><Download size={14} />Exportar CSV</button>
    </div>
    {list.length === 0 ? <div className="flex flex-col items-center rounded-2xl bg-surface-container-low py-16 text-on-surface-variant"><SearchX size={40} /><p className="mt-2 font-semibold">Nenhum projeto encontrado</p><p className="text-sm">Ajuste os filtros ou a busca.</p></div>
      : <div className="overflow-x-auto rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"><table className="w-full min-w-[900px] text-sm">
        <thead className="bg-surface-container-low text-left text-xs uppercase text-on-surface-variant"><tr>{['ID', 'Projeto', 'Analista', 'Desenvolvedor', 'Status', 'Progresso', 'Vigência'].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead>
        <tbody>{list.map(p => <tr key={p.id} onClick={() => onOpen(p.id)} className="cursor-pointer border-t border-outline-variant/40 hover:bg-surface-container-low">
          <td className="p-3 font-mono text-xs text-primary">{p.id}</td>
          <td className="p-3"><p className="font-semibold">{p.title}</p><p className="text-xs text-on-surface-variant">{p.category}</p></td>
          <td className="p-3"><span className="flex items-center gap-2"><Avatar i={p.analyst.initials} />{p.analyst.name}</span></td>
          <td className="p-3"><span className="flex items-center gap-2"><Avatar i={p.developer.initials} />{p.developer.name}</span></td>
          <td className="p-3"><Badge s={p.status} /></td>
          <td className="w-40 p-3"><Bar v={p.progress} s={p.status} /><span className="text-xs text-outline">{p.progress}%</span></td>
          <td className="p-3 text-xs">{fmt(p.startDatePlanned)} → {fmt(p.endDatePlanned)}</td></tr>)}</tbody></table></div>}
  </div>
}
