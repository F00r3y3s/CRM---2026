import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TagService } from "@/lib/services/tag.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TagManager } from "@/components/settings/tag-manager";

export default async function TagsSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const tags = await TagService.list(session.user.tenantId);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Tags</CardTitle>
        <TagManager />
      </CardHeader>
      <CardContent>
        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center gap-2 border rounded-lg px-3 py-2"
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: tag.color || "#6b7280" }}
                />
                <span className="text-sm font-medium">{tag.name}</span>
                <Badge variant="outline" className="text-xs">
                  {(tag as any)._count?.associations || 0} uses
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">
            No tags created yet. Tags can be added from contact and deal detail pages.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
