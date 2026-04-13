import { getContact } from "@/app/actions/contacts";
import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { NoteForm } from "@/components/shared/note-form";
import { NotesList } from "@/components/shared/notes-list";
import { Edit, Mail, Phone, Linkedin, ExternalLink, Briefcase, MapPin, Globe } from "lucide-react";
import { ContactActions } from "@/components/contacts/contact-actions";
import { LeadScoreWidget } from "@/components/contacts/lead-score-widget";
import Link from "next/link";
import { format } from "date-fns";
import { ContactEditableField } from "@/components/contacts/contact-editable-field";
import { TimelineActivityBlock } from "@/components/crm/timeline-activity-block";
import { TimelineService } from "@/lib/services/timeline.service";

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const resolvedParams = await params;
  const contact = await getContact(resolvedParams.id, session.user.tenantId);
  if (!contact) return notFound();

  const timelineItems = await TimelineService.getUnifiedTimeline(
    session.user.tenantId,
    "Contact",
    resolvedParams.id
  );

  const initials = `${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Contact Header */}
      <div className="flex items-start gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-xl">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{contact.firstName} {contact.lastName}</h1>
            <Badge variant="secondary">{contact.lifecycleStage}</Badge>
            {contact.score > 0 && (
              <Badge variant="outline" className="text-xs">Score: {contact.score}</Badge>
            )}
          </div>
          <div className="flex items-center text-muted-foreground">
            <ContactEditableField 
              contactId={contact.id} tenantId={session.user.tenantId} userId={session.user.id} 
              field="title" initialValue={contact.title} className="mr-1"
            />
            {contact.company && (
              <>
                 <span className="mx-1">@</span>
                <Link href={`/companies/${contact.company.id}`} className="text-primary hover:underline">
                  {contact.company.name}
                </Link>
              </>
            )}
          </div>
        </div>
        <ContactActions contactId={contact.id} tenantId={session.user.tenantId} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Contact Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 flex items-center justify-between">
                  <ContactEditableField 
                    contactId={contact.id} tenantId={session.user.tenantId} userId={session.user.id} 
                    field="email" initialValue={contact.email} type="email"
                  />
                  {contact.emailStatus && (
                    <Badge variant="outline" className={cn(
                      "text-[10px] py-0 px-1.5 h-4",
                      contact.emailStatus.toLowerCase() === "valid" ? "text-green-500 border-green-500/20 bg-green-500/10" : "text-amber-500 border-amber-500/20 bg-amber-500/10"
                    )}>
                      {contact.emailStatus}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <ContactEditableField 
                  contactId={contact.id} tenantId={session.user.tenantId} userId={session.user.id} 
                  field="phone" initialValue={contact.phone} type="text"
                />
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div className="flex flex-col">
                  <ContactEditableField 
                    contactId={contact.id} tenantId={session.user.tenantId} userId={session.user.id} 
                    field="location" initialValue={contact.location} type="text"
                  />
                  {contact.countryCode && (
                    <span className="text-[10px] text-muted-foreground uppercase">{contact.countryCode}</span>
                  )}
                </div>
              </div>

              {(contact.linkedinUrl || (contact.socialProfiles as any)?.url) && (
                <div className="pt-2 border-t space-y-2">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase">Social Profiles</p>
                  <div className="flex items-center gap-3">
                    {contact.linkedinUrl && (
                      <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md border hover:bg-muted transition-colors">
                        <Linkedin className="h-4 w-4 text-primary" />
                      </a>
                    )}
                    {(contact.socialProfiles as any)?.url && (
                      <a href={(contact.socialProfiles as any).url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md border hover:bg-muted transition-colors">
                        <Globe className="h-4 w-4 text-primary" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {contact.source && (
                <div className="flex items-center gap-2 text-muted-foreground pt-2 border-t">
                  <span className="font-medium">Source:</span> {contact.source}
                </div>
              )}
              {contact.owner && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium">Owner:</span> {contact.owner.name}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lead Score */}
          <LeadScoreWidget score={contact.score || 0} />

          {/* Tags */}
          {contact.tagAssociations && contact.tagAssociations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Tags</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {contact.tagAssociations.map((ta: any) => (
                  <Badge key={ta.id} variant="secondary" style={ta.tag.color ? { backgroundColor: ta.tag.color + "20", color: ta.tag.color } : undefined}>
                    {ta.tag.name}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content Tabs */}
        <div className="md:col-span-2">
          <Tabs defaultValue="timeline" className="space-y-4">
            <TabsList>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="deals">Deals ({contact.deals?.length || 0})</TabsTrigger>
              <TabsTrigger value="notes">Add Note</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline">
              <Card>
                <CardContent className="pt-6">
                  <TimelineActivityBlock
                    entityType="Contact"
                    entityId={resolvedParams.id}
                    initialItems={timelineItems}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="deals">
              <Card>
                <CardContent className="pt-6">
                  {contact.deals && contact.deals.length > 0 ? (
                    <div className="space-y-3">
                      {contact.deals.map((deal: any) => (
                        <Link key={deal.id} href={`/deals/${deal.id}`} className="block">
                          <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                            <div>
                              <div className="font-medium text-sm">{deal.title}</div>
                              <div className="text-xs text-muted-foreground">
                                {deal.stage?.name || "Unknown stage"}
                                {deal.expectedClose && ` · Close: ${format(new Date(deal.expectedClose), "MMM d, yyyy")}`}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span className="font-semibold text-sm">${deal.value.toLocaleString()}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-sm text-muted-foreground">No deals linked to this contact.</div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardContent className="pt-6 space-y-6">
                  <NoteForm contactId={contact.id} />
                  <NotesList notes={contact.notes || []} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
