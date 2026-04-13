import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Globe, Users, DollarSign, Layers } from "lucide-react";

interface CompanyIntelligenceCardProps {
  company: {
    name: string;
    industry?: string | null;
    size?: string | null;
    domain?: string | null;
    annualRevenue?: number | null;
    techStack?: string[] | null;
    enrichmentStatus?: string | null;
  };
}

export function CompanyIntelligenceCard({ company }: CompanyIntelligenceCardProps) {
  const fields = [
    {
      icon: Building2,
      label: "Industry",
      value: company.industry,
    },
    {
      icon: Users,
      label: "Company Size",
      value: company.size,
    },
    {
      icon: DollarSign,
      label: "Annual Revenue",
      value: company.annualRevenue
        ? `$${company.annualRevenue.toLocaleString()}`
        : null,
    },
    {
      icon: Globe,
      label: "Domain",
      value: company.domain,
    },
  ];

  const filledCount = fields.filter((f) => f.value).length;
  const completeness = Math.round((filledCount / fields.length) * 100);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Company Intelligence</CardTitle>
          <Badge variant={completeness >= 75 ? "default" : "secondary"} className="text-[10px]">
            {completeness}% complete
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {fields.map((field) => (
          <div key={field.label} className="flex items-center gap-2 text-sm">
            <field.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">{field.label}:</span>
            {field.value ? (
              <span className="font-medium">{field.value}</span>
            ) : (
              <span className="text-muted-foreground/60 italic">Not enriched</span>
            )}
          </div>
        ))}

        {/* Tech Stack */}
        {company.techStack && company.techStack.length > 0 && (
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-sm mb-2">
              <Layers className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Tech Stack</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {company.techStack.map((tech) => (
                <Badge key={tech} variant="outline" className="text-xs">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {company.enrichmentStatus && (
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Enrichment Status:</span>
              <Badge
                variant={
                  company.enrichmentStatus === "ENRICHED"
                    ? "default"
                    : company.enrichmentStatus === "PENDING"
                    ? "secondary"
                    : "outline"
                }
                className="text-[10px]"
              >
                {company.enrichmentStatus}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
