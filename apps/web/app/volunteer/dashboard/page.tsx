import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, CheckCircle, Wrench, AlertCircle, XCircle } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

async function getDashboardData(userId: string) {
  const [statusCounts, nextEvent] = await Promise.all([
    prisma.repairRequest.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.repairEvent.findFirst({
      where: { startAt: { gt: new Date() } },
      orderBy: { startAt: "asc" },
      include: {
        _count: { select: { scheduledItems: true } },
      },
    }),
  ]);

  const counts: Record<string, number> = {};
  for (const row of statusCounts) {
    counts[row.status] = row._count.id;
  }

  return { counts, nextEvent };
}

export default async function VolunteerDashboardPage() {
  const session = await auth();
  const { counts, nextEvent } = await getDashboardData(session!.user.id);

  const kpis = [
    {
      label: "Eingereicht",
      count: counts.SUBMITTED ?? 0,
      icon: Clock,
      color: "text-blue-600",
      bg: "bg-blue-50",
      href: "/volunteer/requests?status=SUBMITTED",
    },
    {
      label: "Geprüft",
      count: counts.REVIEWED ?? 0,
      icon: CheckCircle,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      href: "/volunteer/requests?status=REVIEWED",
    },
    {
      label: "In Reparatur",
      count: counts.IN_REPAIR ?? 0,
      icon: Wrench,
      color: "text-orange-600",
      bg: "bg-orange-50",
      href: "/volunteer/requests?status=IN_REPAIR",
    },
    {
      label: "Repariert",
      count: counts.REPAIRED ?? 0,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
      href: "/volunteer/requests?status=REPAIRED",
    },
    {
      label: "Nicht reparierbar",
      count: counts.NOT_REPAIRABLE ?? 0,
      icon: AlertCircle,
      color: "text-red-600",
      bg: "bg-red-50",
      href: "/volunteer/requests?status=NOT_REPAIRABLE",
    },
    {
      label: "Storniert",
      count: counts.CANCELLED ?? 0,
      icon: XCircle,
      color: "text-gray-600",
      bg: "bg-gray-50",
      href: "/volunteer/requests?status=CANCELLED",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Übersicht aller Reparaturanfragen und bevorstehender Veranstaltungen
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {kpis.map((kpi) => (
          <Link key={kpi.label} href={kpi.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className={`inline-flex rounded-full p-2 ${kpi.bg} mb-3`}>
                  <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
                <div className="text-2xl font-bold">{kpi.count}</div>
                <div className="text-xs text-gray-500 mt-1">{kpi.label}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Next Event */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Nächste Veranstaltung
          </CardTitle>
        </CardHeader>
        <CardContent>
          {nextEvent ? (
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-lg">{nextEvent.title}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  📅 {formatDateTime(nextEvent.startAt)}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>
                  {nextEvent._count.scheduledItems} Reparaturen eingeplant
                </span>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href={`/volunteer/events/${nextEvent.id}`}>
                  Veranstaltung öffnen
                </Link>
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="mx-auto mb-3 h-10 w-10 text-gray-400" />
              <p className="text-gray-500 mb-4">Keine bevorstehenden Veranstaltungen</p>
              <Button asChild>
                <Link href="/volunteer/events/new">Veranstaltung erstellen</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Neue Anfragen prüfen</h3>
            <p className="text-sm text-gray-600 mb-4">
              {counts.SUBMITTED ?? 0} neue Anfragen warten auf Prüfung
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/volunteer/requests?status=SUBMITTED">Anfragen anzeigen</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Veranstaltung planen</h3>
            <p className="text-sm text-gray-600 mb-4">
              Erstellen Sie eine neue Veranstaltung und planen Sie Reparaturen ein.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/volunteer/events/new">Neue Veranstaltung</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
