import { getCompany } from "@/app/actions/companies";
import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityTimeline } from "@/components/shared/activity-timeline";
import { NoteForm } from "@/components/shared/note-form";
import { NotesList } from "@/components/shared/notes-list";
import { Edit, Globe, Phone, Linkedin, ExternalLink, MapPin, Users, Building2 } from "lucide-react";
import { CompanyActions } from "@/components/companies/company-actions";
import { CompanyIntelligenceCard } from "@/components/companies/company-intelligence-card";
import Link from "next/link";

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const resolvedParams = await params;
  const company = await getCompany(resolvedParams.id, session.user.tenantId);
  if (!company) return notFound();

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Company Header */}
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center">
          <Building2 className="h-7 w-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{company.name}</h1>
            {company.industry && <Badge variant="secondary">{company.industry}</Badge>}
            {company.size && <Badge variant="outline">{company.size}</Badge>}
          </div>
          {company.domain && (
            <a href={`https://${company.domain}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 text-sm mt-1">
              {company.domain} <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <CompanyActions companyId={company.id} tenantId={session.user.tenantId} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="space-y-4">
          {/* Company Description (New Section) */}
          {company.description && (
            <Card>
              <CardHeader><CardTitle className="text-sm">About {company.name}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {company.description}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-sm">Company Info</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-medium text-muted-foreground">Contact & Location</span>
                {company.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{company.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{company.headquarters || company.address || "No address"}</span>
                </div>
              </div>

              {(company.foundedYear || company.type) && (
                <div className="pt-2 border-t space-y-2">
                  <span className="text-[10px] uppercase font-medium text-muted-foreground">Firmographics</span>
                  <div className="grid grid-cols-2 gap-2">
                    {company.foundedYear && (
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground">Founded</span>
                        <span className="font-medium">{company.foundedYear}</span>
                      </div>
                    )}
                    {company.type && (
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground">Type</span>
                        <span className="font-medium">{company.type}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(company.linkedinUrl || (company.socialProfiles as any)?.url) && (
                <div className="pt-2 border-t space-y-2">
                  <span className="text-[10px] uppercase font-medium text-muted-foreground">Social Links</span>
                  <div className="flex items-center gap-3">
                    {company.linkedinUrl && (
                      <a href={company.linkedinUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md border hover:bg-muted transition-colors">
                        <Linkedin className="h-4 w-4 text-primary" />
                      </a>
                    )}
                    {(company.socialProfiles as any)?.url && (
                      <a href={(company.socialProfiles as any).url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md border hover:bg-muted transition-colors">
                        <Globe className="h-4 w-4 text-primary" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Company Intelligence */}
          <CompanyIntelligenceCard company={{
            name: company.name,
            industry: company.industry,
            size: company.size,
            domain: company.domain,
            annualRevenue: (company as any).annualRevenue ?? null,
            techStack: (company as any).techStack ?? null,
            enrichmentStatus: (company as any).enrichmentStatus ?? null,
          }} />

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4" /> Contacts ({company.contacts?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {company.contacts && company.contacts.length > 0 ? (
                <div className="space-y-2">
                  {company.contacts.map((contact: any) => (
                    <Link key={contact.id} href={`/contacts/${contact.id}`} className="block p-2 rounded hover:bg-muted/50 transition-colors">
                      <div className="font-medium text-sm">{contact.firstName} {contact.lastName}</div>
                      <div className="text-xs text-muted-foreground">{contact.email || contact.title || "No details"}</div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No contacts linked.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <div className="md:col-span-2">
          <Tabs defaultValue="deals" className="space-y-4">
            <TabsList>
              <TabsTrigger value="deals">Deals ({company.deals?.length || 0})</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="notes">Notes ({company.notes?.length || 0})</TabsTrigger>
            </TabsList>

            <TabsContent value="deals">
              <Card>
                <CardContent className="pt-6">
                  {company.deals && company.deals.length > 0 ? (
                    <div className="space-y-3">
                      {company.deals.map((deal: any) => (
                        <Link key={deal.id} href={`/deals/${deal.id}`} className="block">
                          <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                            <div>
                              <div className="font-medium text-sm">{deal.title}</div>
                              <div className="text-xs text-muted-foreground">
                                {deal.stage?.name || "Unknown"} · {deal.owner?.name || "Unassigned"}
                              </div>
                            </div>
                            <span className="font-semibold text-sm">${deal.value.toLocaleString()}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No deals linked.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity">
              <Card>
                <CardContent className="pt-6">
                  <ActivityTimeline activities={company.activities || []} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardContent className="pt-6 space-y-6">
                  <NoteForm companyId={company.id} />
                  <NotesList notes={company.notes || []} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
