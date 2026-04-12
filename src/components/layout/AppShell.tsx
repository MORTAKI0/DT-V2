import Sidebar, { type AppShellUser } from "./Sidebar";
import TopBar, { type TopBarActiveTimer } from "./TopBar";
import { AddTaskModalProvider } from "../tasks/AddTaskModalProvider";
import type { TaskProjectOption } from "../../lib/tasks";

type AppShellProps = Readonly<{
  availableProjects: TaskProjectOption[];
  children: React.ReactNode;
  user: AppShellUser;
  activeTimer: TopBarActiveTimer | null;
}>;

export type { AppShellUser } from "./Sidebar";

export default function AppShell({
  availableProjects,
  children,
  user,
  activeTimer,
}: AppShellProps) {
  return (
    <AddTaskModalProvider availableProjects={availableProjects}>
      <div className="h-screen overflow-hidden bg-background text-text-primary">
        <Sidebar user={user} />

        <div className="flex h-screen min-w-0 flex-col lg:pl-80">
          <TopBar user={user} activeTimer={activeTimer} />
          <main className="min-h-0 flex-1 pt-[60px]">
            <div className="h-full overflow-y-auto">
              <div className="mx-auto min-h-full w-full max-w-[84rem] px-4 py-8 sm:px-6 lg:px-10">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </AddTaskModalProvider>
  );
}
