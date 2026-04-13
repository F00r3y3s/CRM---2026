import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { withTenant } from "@/lib/db/rls-prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CustomFieldEditor } from "@/components/settings/custom-field-editor";

export default async function CustomFieldsSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const db = withTenant(session.user.tenantId);
  const customFields = await db.customFieldDef.findMany({
    orderBy: [{ entityType: "asc" }, { createdAt: "asc" }],
  });

  type CustomField = typeof customFields[number];

  const groupedFields = customFields.reduce<Record<string, CustomField[]>>((acc, field) => {
    if (!acc[field.entityType]) acc[field.entityType] = [];
    acc[field.entityType].push(field);
    return acc;
  }, {});

  const entityTypes = ["Contact", "Company", "Deal"];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Custom Fields</h2>
        <CustomFieldEditor />
      </div>
      {entityTypes.map((entityType) => (
        <Card key={entityType}>
          <CardHeader>
            <CardTitle className="text-base">{entityType} Fields</CardTitle>
          </CardHeader>
          <CardContent>
            {groupedFields[entityType]?.length ? (
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
                  <span>Name</span>
                  <span>Type</span>
                  <span>Required</span>
                  <span>Options</span>
                </div>
                {groupedFields[entityType].map((field) => (
                  <div key={field.id} className="grid grid-cols-4 gap-4 text-sm items-center">
                    <span className="font-medium">{field.fieldName}</span>
                    <Badge variant="outline">{field.fieldType}</Badge>
                    <span>{field.isRequired ? "Yes" : "No"}</span>
                    <span className="text-muted-foreground text-xs">
                      {field.options ? (field.options as string[]).join(", ") : "—"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No custom fields for {entityType.toLowerCase()}s yet.
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
