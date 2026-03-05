import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wrench, Calendar, Users, Leaf } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

async function getUpcomingEvents() {
  return prisma.repairEvent.findMany({
    where: { startAt: { gt: new Date() } },
    orderBy: { startAt: "asc" },
    take: 3,
    include: {
      volunteerOwner: { select: { name: true } },
      _count: { select: { scheduledItems: true } },
    },
  });
}

export default async function HomePage() {
  const events = await getUpcomingEvents();

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-primary">Repair Café</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/auth/login">Anmelden</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/register">Registrieren</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 flex justify-center">
            <div className="rounded-full bg-primary/10 p-6">
              <Wrench className="h-16 w-16 text-primary" />
            </div>
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Gemeinsam reparieren
          </h1>
          <p className="mb-8 text-lg text-gray-600">
            Bringen Sie Ihr defektes Gerät mit! Unsere ehrenamtlichen Helfer
            reparieren gemeinsam mit Ihnen – kostenlos und nachhaltig.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/auth/register">Reparaturanfrage stellen</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">Als Helfer anmelden</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto py-16">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-blue-100 p-4">
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <h3 className="mb-2 text-lg font-semibold">Regelmäßige Events</h3>
            <p className="text-gray-600">
              Wir treffen uns regelmäßig in verschiedenen Stadtteilen.
            </p>
          </div>
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-green-100 p-4">
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h3 className="mb-2 text-lg font-semibold">Ehrenamtliche Helfer</h3>
            <p className="text-gray-600">
              Fachkundige Freiwillige helfen Ihnen bei der Reparatur.
            </p>
          </div>
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-yellow-100 p-4">
                <Leaf className="h-8 w-8 text-yellow-600" />
              </div>
            </div>
            <h3 className="mb-2 text-lg font-semibold">Kostenlos & Nachhaltig</h3>
            <p className="text-gray-600">
              Kein Geld, kein Müll – einfach länger nutzen.
            </p>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="container mx-auto py-16">
        <h2 className="mb-8 text-center text-3xl font-bold">Nächste Veranstaltungen</h2>
        {events.length === 0 ? (
          <p className="text-center text-gray-500">
            Keine bevorstehenden Veranstaltungen geplant.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDateTime(event.startAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">📍</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>
                        {event._count.scheduledItems}/{event.capacity} Plätze belegt
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="container mx-auto text-center text-sm text-gray-500">
          <p>© 2026 Repair Café – Gemeinsam reparieren für eine nachhaltige Zukunft</p>
        </div>
      </footer>
    </div>
  );
}
