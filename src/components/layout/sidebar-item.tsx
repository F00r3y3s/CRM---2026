"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  href: string;
  isCollapsed: boolean;
}

export function SidebarItem({ icon: Icon, label, href, isCollapsed }: SidebarItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  const itemContent = (
    <Link
      href={href}
      className={cn(
        "flex h-9 items-center rounded-lg px-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
        isActive ? "bg-accent text-accent-foreground border-l-2 border-primary" : "text-muted-foreground border-l-2 border-transparent",
        isCollapsed ? "justify-center" : "justify-start"
      )}
    >
      <Icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
      {!isCollapsed && <span>{label}</span>}
    </Link>
  );

  if (isCollapsed) {
    return (
      <Tooltip>
        {/* Base UI's Trigger usually renders a button by default. 
            By providing the Link as a child, we need to ensure we don't nest buttons.
            In this workspace's Base UI setup, we use the component directly if it doesn't support asChild.
        */}
        <TooltipTrigger render={itemContent} />
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    );
  }

  return itemContent;
}
