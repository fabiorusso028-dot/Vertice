import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText } from "lucide-react";

import { getSessionContext } from "@/lib/auth/get-session";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  try {
    const session = await getSessionContext();
    if (session) {
      redirect("/");
    }
  } catch {
    // Allow login page if session check fails (e.g. TLS)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-6">
      <Link href="/login" className="mb-8 flex items-center gap-2 text-primary">
        <FileText className="h-8 w-8" />
        <span className="text-2xl font-semibold tracking-tight">V{"\u00e9"}rtice</span>
      </Link>
      <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">{children}</div>
    </div>
  );
}
