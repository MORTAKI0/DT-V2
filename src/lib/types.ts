import {
  openClawOutputs,
  projects,
  taskStatusEnum,
  tasks,
  timeLogs,
  weeklyGoals,
} from './db/schema'

export type TaskStatus = (typeof taskStatusEnum.enumValues)[number]

export type Project = typeof projects.$inferSelect
export type Task = typeof tasks.$inferSelect
export type WeeklyGoal = typeof weeklyGoals.$inferSelect
export type TimeLog = typeof timeLogs.$inferSelect
export type OpenClawOutput = typeof openClawOutputs.$inferSelect

export type {
  CompositeTypes,
  Database,
  Enums,
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
} from './supabase/types'
