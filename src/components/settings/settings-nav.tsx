import Link from "next/link";
import { Users, GitBranch, Puzzle, Tag, Palette, Upload, ScrollText, Database, Target, CopyMinus, CreditCard, Plug, ReceiptText } from "lucide-react";
import { auth } from "@/lib/auth";

// ── User-scoped settings ────────────────────────────────────────────────────
const USER_NAV = [
  { href: "/settings/appearance", label: "Appearance", icon: Palette },
] as const;

// ── Workspace-scoped settings (all roles) ───────────────────────────────────
const WORKSPACE_NAV = [
  { href: "/settings/team", label: "Team", icon: Users },
  { href: "/settings/pipelines", label: "Pipelines", icon: GitBranch },
  { href: "/settings/custom-fields", label: "Custom Fields", icon: Puzzle },
  { href: "/settings/tags", label: "Tags", icon: Tag },
  { href: "/settings/enrichment", label: "Data Enrichment", icon: Database },
  { href: "/settings/enrichment/credits", label: "Credit Usage", icon: CreditCard },
  { href: "/settings/scoring", label: "AI Lead Scoring", icon: Target },
  { href: "/settings/deduplication", label: "Deduplication", icon: CopyMinus },
  { href: "/settings/integrations", label: "Integrations", icon: Plug },
  { href: "/settings/import-export", label: "Import / Export", icon: Upload },
  { href: "/settings/audit", label: "Audit Log", icon: ScrollText },
] as const;

// ── Admin-only workspace settings ────────────────────────────────────────────
const ADMIN_NAV = [
  { href: "/settings/billing", label: "Billing", icon: ReceiptText },
] as const;

// Keep backward-compat export for any existing consumers
export const SETTINGS_NAV = [...WORKSPACE_NAV];

export async function SettingsNav() {
  const session = await auth();
  const isAdmin =
    session?.user?.role === "ADMIN" || session?.user?.role === "OWNER";

  return (
    <nav className="space-y-4">
      {/* Workspace group */}
      <div className="space-y-1">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-1">
          Workspace
        </p>
        {WORKSPACE_NAV.map((item) => (
          <SettingsNavLink key={item.href} {...item} />
        ))}
        {/* Admin-only entries */}
        {isAdmin &&
          ADMIN_NAV.map((item) => (
            <SettingsNavLink key={item.href} {...item} />
          ))}
      </div>

      {/* User group */}
      <div className="space-y-1">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-1">
          User
        </p>
        {USER_NAV.map((item) => (
          <SettingsNavLink key={item.href} {...item} />
        ))}
      </div>
    </nav>
  );
}

function SettingsNavLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}
