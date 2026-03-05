import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { STATUS_LABELS, STATUS_COLORS, CATEGORY_LABELS } from "@/lib/domain/types";
import { EventEditForm } from "@/components/volunteer/event-edit-form";
import { EventDeleteButton } from "@/components/volunteer/event-delete-button";

async function getEvent(id: string) {
  return prisma.repairEvent.findUnique({
    where: { id },
    include: {
      volunteerOwner: { select: { id: true, name: true } },
      scheduledItems: {
        where: { status: { not: "CANCELLED" } },
        include: {
          createdBy: { select: { name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export default async function VolunteerEventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) notFound();

  const isOwner = event.volunteerOwner.id === session!.user.id;
  const usedCapacity = event.scheduledItems.length;
  const fillPercent = Math.min(100, (usedCapacity / event.capacity) * 100);
  const isFull = usedCapacity >= event.capacity;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/volunteer/events">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        {/* Event Info */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl">{event.title}</CardTitle>
              {isOwner && (
                <div className="flex gap-2">
                  <EventDeleteButton eventId={event.id} />
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>
                  {formatDateTime(event.startAt)} – {formatDateTime(event.endAt)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4" />
                <span
                  className={isFull ? "text-red-600 font-medium" : "text-gray-600"}
                >
                  {usedCapacity}/{event.capacity} Plätze belegt
                  {isFull && " (voll)"}
                </span>
              </div>
              {/* Capacity bar */}
              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className={`h-2 rounded-full transition-all ${
                    isFull ? "bg-red-500" : fillPercent > 75 ? "bg-yellow-500" : "bg-primary"
                  }`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
              <p className="text-xs text-gray-500">
                Erstellt von: {event.volunteerOwner.name}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Edit Form (only for owner) */}
        {isOwner && (
          <EventEditForm event={event} />
        )}

        {/* Scheduled Items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Eingeplante Reparaturen ({usedCapacity})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {event.scheduledItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  Noch keine Reparaturen eingeplant.
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Gehen Sie zu{" "}
                  <Link href="/volunteer/requests" className="text-primary hover:underline">
                    Anfragen
                  </Link>{" "}
                  um Anfragen einzuplanen.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {event.scheduledItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 rounded-md border p-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{item.title}</span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            STATUS_COLORS[item.status]
                          }`}
                        >
                          {STATUS_LABELS[item.status]}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                          {CATEGORY_LABELS[item.category]}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Von: {item.createdBy.name}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/volunteer/requests/${item.id}`}>Details</Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
