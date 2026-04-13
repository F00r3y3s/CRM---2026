"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { signIn } from "next-auth/react";

export default function IntegrationsPage() {
  const handleConnectGoogle = () => {
    signIn("google", { callbackUrl: "/settings/integrations" });
  };

  const handleConnectMicrosoft = () => {
    signIn("azure-ad", { callbackUrl: "/settings/integrations" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Integrations</h3>
        <p className="text-sm text-muted-foreground">
          Securely connect your email providers to automatically sync emails and calendar events.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-row items-center gap-2">
              <Mail className="h-5 w-5" />
              <span>Google Workspace</span>
            </CardTitle>
            <CardDescription>
              Sync your Gmail and Google Calendar with AINAR CRM.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={handleConnectGoogle} className="w-full">
              Connect Google Workspace
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex flex-row items-center gap-2">
              <Mail className="h-5 w-5" />
              <span>Microsoft 365</span>
            </CardTitle>
            <CardDescription>
              Sync your Outlook email and Teams calendar with AINAR CRM.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={handleConnectMicrosoft} className="w-full">
              Connect Microsoft 365
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
