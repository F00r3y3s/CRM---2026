import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  
  if (!session || !session.user) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* 
        Sidebar: Occupies the 'start' side. 
        Logical props: w-[280px] shrink-0 border-ie (border-inline-end) 
      */}
      <Sidebar user={session.user} />

      <div className="flex flex-1 flex-col overflow-hidden relative">
        <Topbar user={session.user} />
        
        {/* 
          Main Content Area: Pristine Split-Pane Architecture
          Logical props: ps-4 (padding-start), pe-6 (padding-end)
        */}
        <main className="flex-1 overflow-auto ps-4 pe-6 py-6 bg-slate-50 dark:bg-slate-950">
          <div className="mx-auto max-w-[1600px] h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
