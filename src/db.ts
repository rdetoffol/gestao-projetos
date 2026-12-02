import Dexie, { type Table } from 'dexie'
import type { Project, MacroActivity, DetailedTask, Sprint } from './types'
class DB extends Dexie {
  projects!: Table<Project, string>; macroActivities!: Table<MacroActivity, string>
  tasks!: Table<DetailedTask, string>; sprints!: Table<Sprint, string>
  constructor() {
    super('cronoagile')
    this.version(1).stores({ projects: 'id,status,period', macroActivities: 'id,projectId', tasks: 'id,projectId,macroActivityId,sprintId,status', sprints: 'id,status' })
  }
}
export const db = new DB()
const D = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
const P = (name: string) => ({ name, initials: name.split(' ').map(s => s[0]).join('').slice(0, 2) })

export async function seed() {
  if (await db.projects.count()) return
  const pr = (id: string, title: string, category: string, a: string, d: string, status: Project['status'], progress: number, s: number, e: number, period: Project['period'], pts: number): Project =>
    ({ id, title, category, analyst: P(a), developer: P(d), status, progress, startDatePlanned: D(s), endDatePlanned: D(e), period, totalStoryPoints: pts })
  await db.projects.bulkAdd([
    pr('PRJ-104', 'Migração Cloud ERP', 'Infraestrutura • Squad Core', 'Ana Souza', 'Carlos Lima', 'No Prazo', 68, -60, 60, 'q2', 135),
    pr('PRJ-108', 'Portal B2B', 'Comercial • Squad Web', 'Bruno Alves', 'Diego Rocha', 'Em Risco', 42, -40, 50, 'q2', 90),
    pr('PRJ-112', 'App Logística', 'Operações • Squad Mobile', 'Carla Dias', 'Eduardo Melo', 'Atrasado', 25, -90, -5, 'q3', 70),
    pr('PRJ-115', 'Data Lake Corporativo', 'Dados • Squad BI', 'Ana Souza', 'Fábio Nunes', 'No Prazo', 85, -120, 20, 'q3', 110),
    pr('PRJ-119', 'Revamp CRM', 'Comercial • Squad Web', 'Bruno Alves', 'Diego Rocha', 'Concluído', 100, -150, -30, 'q2', 60),
  ])
  const m = (id: string, projectId: string, order: number, title: string, s: number, e: number, tp: number, cp: number, team: string, status: PStatusT): MacroActivity =>
    ({ id, projectId, order, title, startDate: D(s), endDate: D(e), totalPoints: tp, completedPoints: cp, team, status, progress: Math.round(cp / tp * 100) })
  type PStatusT = Project['status']
  await db.macroActivities.bulkAdd([
    m('macro-1', 'PRJ-104', 1, '1. Engenharia de Detalhes', -60, -20, 40, 40, 'Equipe Arquitetura', 'Concluído'),
    m('macro-2', 'PRJ-104', 2, '2. Migração de Dados', -20, 25, 55, 33, 'Equipe Dados', 'No Prazo'),
    m('macro-3', 'PRJ-104', 3, '3. Homologação e Go-Live', 25, 60, 40, 4, 'Equipe QA', 'Em Risco'),
    m('macro-4', 'PRJ-108', 1, '1. Front-end Portal', -40, 10, 50, 20, 'Equipe Web', 'Em Risco'),
    m('macro-5', 'PRJ-112', 1, '1. Rotas e Entregas', -90, -5, 70, 18, 'Equipe Mobile', 'Atrasado'),
  ])
  const t = (id: string, mac: string, prj: string, sp: string | null, title: string, pts: number, pri: DetailedTask['priority'], st: DetailedTask['status'], who: string): DetailedTask =>
    ({ id, macroActivityId: mac, projectId: prj, sprintId: sp, title, storyPoints: pts, priority: pri, status: st, assignee: P(who) })
  await db.tasks.bulkAdd([
    t('TSK-101', 'macro-1', 'PRJ-104', null, 'Mapear integrações legadas', 5, 'Alta', 'Concluído', 'Carlos Lima'),
    t('TSK-102', 'macro-2', 'PRJ-104', 'sprint-14', 'Script de migração de clientes', 8, 'Alta', 'Em Andamento', 'Carlos Lima'),
    t('TSK-103', 'macro-2', 'PRJ-104', 'sprint-14', 'Validar integridade de dados', 5, 'Média', 'A Fazer', 'Ana Souza'),
    t('TSK-104', 'macro-2', 'PRJ-104', 'sprint-14', 'Configurar VPN do ambiente', 3, 'Média', 'Impedimento', 'Fábio Nunes'),
    t('TSK-105', 'macro-3', 'PRJ-104', 'sprint-15', 'Plano de testes de regressão', 8, 'Alta', 'A Fazer', 'Ana Souza'),
    t('TSK-106', 'macro-3', 'PRJ-104', null, 'Plano de rollback', 5, 'Média', 'A Fazer', 'Carlos Lima'),
    t('TSK-201', 'macro-4', 'PRJ-108', 'sprint-14', 'Layout do catálogo B2B', 8, 'Média', 'Concluído', 'Diego Rocha'),
    t('TSK-202', 'macro-4', 'PRJ-108', null, 'Checkout com aprovação', 13, 'Alta', 'A Fazer', 'Diego Rocha'),
    t('TSK-301', 'macro-5', 'PRJ-112', null, 'Otimização de rotas offline', 13, 'Alta', 'A Fazer', 'Eduardo Melo'),
  ])
  await db.sprints.bulkAdd([
    { id: 'sprint-14', name: 'Sprint 14', periodLabel: '12/05 a 23/05', status: 'Ativa', maxPoints: 40 },
    { id: 'sprint-15', name: 'Sprint 15', periodLabel: '26/05 a 06/06', status: 'Planejada', maxPoints: 40 },
    { id: 'sprint-16', name: 'Sprint 16', periodLabel: '09/06 a 20/06', status: 'Backlog', maxPoints: 40 },
  ])
}

export async function recalc(pid: string) {
  const ts = await db.tasks.where('projectId').equals(pid).toArray()
  const pct = (l: DetailedTask[]) => Math.round(l.filter(x => x.status === 'Concluído').reduce((a, x) => a + x.storyPoints, 0) / (l.reduce((a, x) => a + x.storyPoints, 0) || 1) * 100)
  await db.projects.update(pid, { progress: pct(ts), totalStoryPoints: ts.reduce((a, x) => a + x.storyPoints, 0) })
  for (const mc of await db.macroActivities.where('projectId').equals(pid).toArray()) {
    const l = ts.filter(x => x.macroActivityId === mc.id)
    if (l.length) await db.macroActivities.update(mc.id, { progress: pct(l), totalPoints: l.reduce((a, x) => a + x.storyPoints, 0) })
  }
}
