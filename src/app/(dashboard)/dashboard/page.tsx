import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardService } from "@/lib/services/dashboard.service";
import { ActivityService } from "@/lib/services/activity.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, TrendingUp, Activity } from "lucide-react";
import { PipelineChart } from "@/components/dashboard/pipeline-chart";
import { RecentActivityFeed } from "@/components/dashboard/recent-activity";
import { RecentContacts } from "@/components/dashboard/recent-contacts";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const tenantId = session.user.tenantId;

  const [metrics, pipelineData, recentActivities, recentContacts, upcomingTasks] = await Promise.all([
    DashboardService.getMetrics(tenantId),
    DashboardService.getPipelineOverview(tenantId),
    DashboardService.getRecentActivities(tenantId),
    DashboardService.getRecentContacts(tenantId),
    ActivityService.getUpcomingTasks(tenantId, undefined, 5),
  ]);

  const statCards = [
    { title: "Total Contacts", value: metrics.contacts.toLocaleString(), icon: Users, change: null },
    { title: "Companies", value: metrics.companies.toLocaleString(), icon: Building2, change: null },
    { title: "Pipeline Value", value: `$${metrics.pipelineValue.toLocaleString()}`, icon: TrendingUp, change: `${metrics.openDeals} open deals` },
    { title: "Activities Today", value: metrics.activitiesToday.toLocaleString(), icon: Activity, change: null },
  ];

  return (
    <div className="h-full flex flex-col space-y-6" suppressHydrationWarning>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your CRM performance.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.change && (
                <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts + Feed Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pipeline Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <PipelineChart data={pipelineData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentActivityFeed activities={recentActivities} />
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length > 0 ? (
              <div className="space-y-2">
                {upcomingTasks.map((task: any) => (
                  <div key={task.id} className="flex items-center justify-between text-sm p-2 rounded border">
                    <div>
                      <span className="font-medium">{task.subject}</span>
                      {task.contact && (
                        <span className="text-muted-foreground ml-2">
                          — {task.contact.firstName} {task.contact.lastName}
                        </span>
                      )}
                    </div>
                    {/* Use a stable date format to avoid hydration mismatches */}
                    <span className="text-xs text-muted-foreground">
                      {new Date(task.date).toISOString().split('T')[0]}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No upcoming tasks.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recently Added Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentContacts contacts={recentContacts} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
