import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Calendar, MapPin, Users } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

async function getEvents() {
  return prisma.repairEvent.findMany({
    orderBy: { startAt: "desc" },
    include: {
      volunteerOwner: { select: { name: true } },
      _count: { select: { scheduledItems: true } },
    },
  });
}

export default async function VolunteerEventsPage() {
  const events = await getEvents();
  const now = new Date();

  const upcoming = events.filter((e) => e.startAt > now);
  const past = events.filter((e) => e.startAt <= now);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Veranstaltungen</h1>
          <p className="mt-1 text-sm text-gray-600">
            {upcoming.length} bevorstehend, {past.length} vergangen
          </p>
        </div>
        <Button asChild>
          <Link href="/volunteer/events/new">
            <Plus className="mr-2 h-4 w-4" />
            Neue Veranstaltung
          </Link>
        </Button>
      </div>

      {events.length === 0 ? (
        <div className="py-20 text-center">
          <Calendar className="mx-auto mb-4 h-12 w-12 text-gray-400" />
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            Keine Veranstaltungen vorhanden
          </h3>
          <Button asChild>
            <Link href="/volunteer/events/new">Erste Veranstaltung erstellen</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-gray-700">
                Bevorstehende Veranstaltungen
              </h2>
              <div className="space-y-3">
                {upcoming.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-gray-400">
                Vergangene Veranstaltungen
              </h2>
              <div className="space-y-3 opacity-70">
                {past.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
}: {
  event: {
    id: string;
    title: string;
    location: string;
    startAt: Date;
    endAt: Date;
    capacity: number;
    volunteerOwner: { name: string };
    _count: { scheduledItems: number };
  };
}) {
  const usedCapacity = event._count.scheduledItems;
  const fillPercent = Math.min(100, (usedCapacity / event.capacity) * 100);
  const isFull = usedCapacity >= event.capacity;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{event.title}</h3>
            <div className="mt-1 space-y-1 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDateTime(event.startAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>
                  {usedCapacity}/{event.capacity} Plätze
                  {isFull && <span className="ml-1 text-red-600 font-medium">(voll)</span>}
                </span>
              </div>
            </div>
            {/* Capacity bar */}
            <div className="mt-2 h-1.5 w-full rounded-full bg-gray-200">
              <div
                className={`h-1.5 rounded-full ${isFull ? "bg-red-500" : "bg-primary"}`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/volunteer/events/${event.id}`}>Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
