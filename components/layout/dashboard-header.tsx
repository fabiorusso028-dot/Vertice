import { signOut } from "@/actions/auth.actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { SessionContext } from "@/lib/auth/get-session";

type DashboardHeaderProps = {
  title: string;
  description?: string;
  session: SessionContext;
};

function initials(name: string | null | undefined, email: string): string {
  if (name?.trim()) {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export function DashboardHeader({ title, description, session }: DashboardHeaderProps) {
  const displayName = session.profile?.full_name ?? session.email;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium">{displayName}</p>
          <p className="text-xs text-muted-foreground">{session.email}</p>
        </div>
        <Avatar>
          <AvatarFallback>
            {initials(session.profile?.full_name, session.email)}
          </AvatarFallback>
        </Avatar>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">
            Sair
          </Button>
        </form>
      </div>
    </header>
  );
}
