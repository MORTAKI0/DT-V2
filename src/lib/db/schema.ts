import {
  timestamp,
  date,
  integer,
  pgEnum,
  pgPolicy,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const taskStatusEnum = pgEnum('task_status', ['todo', 'in_progress', 'done'])

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id').notNull(),
    name: text('name').notNull(),
    description: text('description'),
    color: text('color').default('#22c55e'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
  },
  (table) => [
    pgPolicy('projects_user_access', {
      as: 'permissive',
      for: 'all',
      to: 'authenticated',
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS()

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id').notNull(),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    status: taskStatusEnum('status').default('todo'),
    scheduledDate: date('scheduled_date'),
    estimateMins: integer('estimate_mins'),
    actualMins: integer('actual_mins').default(0),
    timerStartedAt: timestamp('timer_started_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (table) => [
    pgPolicy('tasks_user_access', {
      as: 'permissive',
      for: 'all',
      to: 'authenticated',
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS()

export const weeklyGoals = pgTable(
  'weekly_goals',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id').notNull(),
    weekStart: date('week_start').notNull(),
    goalText: text('goal_text'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    uniqueIndex('weekly_goals_user_week_unique').on(table.userId, table.weekStart),
    pgPolicy('weekly_goals_user_access', {
      as: 'permissive',
      for: 'all',
      to: 'authenticated',
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS()

export const timeLogs = pgTable(
  'time_logs',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id').notNull(),
    taskId: uuid('task_id').references(() => tasks.id, { onDelete: 'set null' }),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    durationMins: integer('duration_mins'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    pgPolicy('time_logs_user_access', {
      as: 'permissive',
      for: 'all',
      to: 'authenticated',
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS()

export const openClawOutputs = pgTable(
  'openclaw_outputs',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id').notNull(),
    taskId: uuid('task_id').references(() => tasks.id, { onDelete: 'set null' }),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    pgPolicy('openclaw_outputs_user_access', {
      as: 'permissive',
      for: 'all',
      to: 'authenticated',
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS()
