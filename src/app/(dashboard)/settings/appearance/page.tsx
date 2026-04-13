"use client";

import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Moon, Sun, Monitor } from "lucide-react";
import { ThemePicker } from "@/components/settings/theme-picker";

const THEMES = [
  { name: "Light", value: "light", icon: Sun },
  { name: "Dark", value: "dark", icon: Moon },
  { name: "System", value: "system", icon: Monitor },
];

export default function AppearanceSettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Color Theme</CardTitle>
          <p className="text-sm text-muted-foreground">Choose a primary color for the application.</p>
        </CardHeader>
        <CardContent>
          <ThemePicker />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Theme Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {THEMES.map((t) => (
              <Button
                key={t.value}
                variant={theme === t.value ? "default" : "outline"}
                className="h-auto py-4 flex-col gap-2 relative"
                onClick={() => setTheme(t.value)}
              >
                <t.icon className="h-5 w-5" />
                <span className="text-xs">{t.name}</span>
                {theme === t.value && (
                  <Check className="absolute top-2 right-2 h-3 w-3" />
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
