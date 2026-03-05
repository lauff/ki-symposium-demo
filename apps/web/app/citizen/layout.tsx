import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logoutUser } from "@/app/actions/auth.actions";
import { Wrench, LogOut, List } from "lucide-react";

export default async function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "CITIZEN") {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold text-primary">
              <Wrench className="h-5 w-5" />
              Repair Café
            </Link>
            <nav className="flex gap-4">
              <Link
                href="/citizen/requests"
                className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary"
              >
                <List className="h-4 w-4" />
                Meine Anfragen
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">{session.user.name}</span>
            <form action={logoutUser}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-1" />
                Abmelden
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="container mx-auto py-8">{children}</main>
    </div>
  );
}
