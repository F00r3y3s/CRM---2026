"use client";

import { useEffect, useState } from "react";
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  PieChart, 
  Settings, 
  CheckSquare, 
  ChevronLeft,
  Briefcase
} from "lucide-react";
import { User } from "next-auth";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  user: User;
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "Contacts", href: "/contacts" },
  { icon: Building2, label: "Companies", href: "/companies" },
  { icon: Briefcase, label: "Deals", href: "/deals" },
  { icon: CheckSquare, label: "Tasks", href: "/tasks" },
  { icon: PieChart, label: "Leads", href: "/leads" },
  { icon: PieChart, label: "Analytics", href: "/analytics", roles: ["ADMIN", "MANAGER"] },
];

export function Sidebar({ user }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const stored = localStorage.getItem("sidebar_collapsed");
    if (stored) {
      setIsCollapsed(stored === "true");
    }
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === "b") {
        e.preventDefault();
        toggleSidebar();
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const newVal = !prev;
      localStorage.setItem("sidebar_collapsed", String(newVal));
      return newVal;
    });
  };

  if (!isMounted) return <div className="w-[240px] border-r bg-muted/20 h-full hidden md:block" />; // Prevent hydration mismatch

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r bg-muted/20 transition-all duration-300",
        isCollapsed ? "w-[64px]" : "w-[240px]"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b px-4">
        {!isCollapsed && <span className="font-semibold px-2">Core CRM</span>}
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8 ml-auto", isCollapsed && "mx-auto")}
          onClick={toggleSidebar}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")} />
          <span className="sr-only">Toggle Sidebar</span>
        </Button>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid gap-1 px-2">
          {navItems.map((item) => {
            if (item.roles && !item.roles.includes((user as any).role)) return null;
            return (
              <SidebarItem
                key={item.href}
                href={item.href}
                icon={item.icon}
                label={item.label}
                isCollapsed={isCollapsed}
              />
            );
          })}
        </nav>
      </div>
      <div className="mt-auto border-t p-2">
        <nav className="grid gap-1">
          <SidebarItem
            href="/settings"
            icon={Settings}
            label="Settings"
            isCollapsed={isCollapsed}
          />
        </nav>
      </div>
    </aside>
  );
}
