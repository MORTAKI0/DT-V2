CREATE TABLE "openclaw_outputs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"task_id" uuid,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "openclaw_outputs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "time_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"task_id" uuid,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone,
	"duration_mins" integer,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "time_logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "projects" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "tasks" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "weekly_goals" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "openclaw_outputs" ADD CONSTRAINT "openclaw_outputs_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "time_logs" ADD CONSTRAINT "time_logs_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "projects_user_access" ON "projects" AS PERMISSIVE FOR ALL TO "authenticated" USING (auth.uid() = "projects"."user_id") WITH CHECK (auth.uid() = "projects"."user_id");--> statement-breakpoint
CREATE POLICY "tasks_user_access" ON "tasks" AS PERMISSIVE FOR ALL TO "authenticated" USING (auth.uid() = "tasks"."user_id") WITH CHECK (auth.uid() = "tasks"."user_id");--> statement-breakpoint
CREATE POLICY "weekly_goals_user_access" ON "weekly_goals" AS PERMISSIVE FOR ALL TO "authenticated" USING (auth.uid() = "weekly_goals"."user_id") WITH CHECK (auth.uid() = "weekly_goals"."user_id");--> statement-breakpoint
CREATE POLICY "openclaw_outputs_user_access" ON "openclaw_outputs" AS PERMISSIVE FOR ALL TO "authenticated" USING (auth.uid() = "openclaw_outputs"."user_id") WITH CHECK (auth.uid() = "openclaw_outputs"."user_id");--> statement-breakpoint
CREATE POLICY "time_logs_user_access" ON "time_logs" AS PERMISSIVE FOR ALL TO "authenticated" USING (auth.uid() = "time_logs"."user_id") WITH CHECK (auth.uid() = "time_logs"."user_id");