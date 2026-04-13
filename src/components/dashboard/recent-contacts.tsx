import { Contact, Company } from "@prisma/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

type ContactWithCompany = Contact & { company: Company | null };

interface RecentContactsProps {
  contacts: ContactWithCompany[];
}

export function RecentContacts({ contacts }: RecentContactsProps) {
  if (contacts.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-4">No contacts yet.</p>;
  }

  return (
    <div className="space-y-3">
      {contacts.map((c) => (
        <Link key={c.id} href={`/contacts/${c.id}`} className="flex items-center gap-3 text-sm hover:bg-muted/50 p-2 rounded-lg transition-colors">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {c.firstName.charAt(0)}{c.lastName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{c.firstName} {c.lastName}</p>
            <p className="text-xs text-muted-foreground truncate">
              {c.company?.name || c.email || "No details"}
            </p>
          </div>
          <span className="text-xs text-muted-foreground flex-shrink-0">
            {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
          </span>
        </Link>
      ))}
    </div>
  );
}
