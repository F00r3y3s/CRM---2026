import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { withTenant } from "@/lib/db/rls-prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { DataTable } from "@/components/ui/data-table";
import { columns } from "./columns";

interface AuditPageProps {
  searchParams: Promise<{ page?: string; entity?: string }>;
}

export default async function AuditLogPage({ searchParams }: AuditPageProps) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const db = withTenant(session.user.tenantId);
  const params = await searchParams;
  const page = params.page ? parseInt(params.page) : 1;

  const where = {
    ...(params.entity && { entityType: params.entity }),
  };

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 20,
      skip: (page - 1) * 20,
    }),
    db.auditLog.count({ where }),
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Audit Log</CardTitle>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={logs} />
        {total > 20 && (
          <div className="mt-4 text-sm text-muted-foreground text-center">
            Showing {logs.length} of {total} entries
          </div>
        )}
      </CardContent>
    </Card>
  );
}
