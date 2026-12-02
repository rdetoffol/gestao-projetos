export type PStatus = 'No Prazo' | 'Em Risco' | 'Atrasado' | 'Concluído'
// Datas em ISO (YYYY-MM-DD) para permitir cálculo no Gantt; formatadas na UI.
export interface Project {
  id: string; title: string; category: string
  analyst: { name: string; avatar?: string; initials: string }
  developer: { name: string; initials: string }
  status: PStatus; progress: number
  startDatePlanned: string; endDatePlanned: string
  period: 'q2' | 'q3' | 'q4'; totalStoryPoints: number
}
export interface MacroActivity {
  id: string; projectId: string; order: number; title: string
  startDate: string; endDate: string; totalPoints: number; completedPoints: number
  team: string; status: PStatus; progress: number
}
export interface DetailedTask {
  id: string; macroActivityId: string; projectId: string; sprintId?: string | null
  title: string; storyPoints: number; priority: 'Baixa' | 'Média' | 'Alta'
  status: 'A Fazer' | 'Em Andamento' | 'Impedimento' | 'Concluído'
  assignee: { name: string; initials: string }
}
export interface Sprint { id: string; name: string; periodLabel: string; status: 'Ativa' | 'Planejada' | 'Backlog' | 'Fechada'; maxPoints: number }
