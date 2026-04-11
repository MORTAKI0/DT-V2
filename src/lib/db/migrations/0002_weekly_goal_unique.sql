CREATE UNIQUE INDEX "weekly_goals_user_week_unique" ON "weekly_goals" USING btree ("user_id","week_start");
