import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, MapPin, User } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  CATEGORY_LABELS,
  VOLUNTEER_FORWARD_TRANSITIONS,
} from "@/lib/domain/types";
import { VolunteerRequestActions } from "@/components/volunteer/request-actions";

async function getRequest(id: string) {
  return prisma.repairRequest.findUnique({
    where: { id },
    include: {
      createdBy: { select: { name: true, email: true, phone: true } },
      claimedBy: { select: { id: true, name: true } },
      scheduledEvent: true,
    },
  });
}

async function getAvailableEvents() {
  return prisma.repairEvent.findMany({
    where: { startAt: { gt: new Date() } },
    orderBy: { startAt: "asc" },
    include: {
      _count: { select: { scheduledItems: { where: { status: { not: "CANCELLED" } } } } },
    },
  });
}

export default async function VolunteerRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;
  const [request, events] = await Promise.all([
    getRequest(id),
    getAvailableEvents(),
  ]);

  if (!request) notFound();

  const allowedTransitions = VOLUNTEER_FORWARD_TRANSITIONS[request.status] ?? [];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/volunteer/requests">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <CardTitle className="text-xl">{request.title}</CardTitle>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_COLORS[request.status]
                    }`}
                  >
                    {STATUS_LABELS[request.status]}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                    {CATEGORY_LABELS[request.category]}
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700">Beschreibung</h4>
                <p className="mt-1 text-sm text-gray-600">{request.description}</p>
              </div>

              <div className="rounded-md bg-gray-50 p-3 space-y-2">
                <h4 className="text-sm font-medium text-gray-700">
                  <User className="inline h-4 w-4 mr-1" />
                  Einsender
                </h4>
                <p className="text-sm text-gray-600">{request.createdBy.name}</p>
                <p className="text-sm text-gray-500">{request.createdBy.email}</p>
                {request.createdBy.phone && (
                  <p className="text-sm text-gray-500">📞 {request.createdBy.phone}</p>
                )}
              </div>

              {request.claimedBy && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Zuständiger Helfer</h4>
                  <p className="mt-1 text-sm text-gray-600">{request.claimedBy.name}</p>
                </div>
              )}

              {request.scheduledEvent && (
                <div className="rounded-md bg-purple-50 p-3">
                  <h4 className="text-sm font-medium text-purple-800">Eingeplante Veranstaltung</h4>
                  <div className="mt-1 space-y-1">
                    <p className="text-sm text-purple-700">{request.scheduledEvent.title}</p>
                    <div className="flex items-center gap-2 text-sm text-purple-700">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDateTime(request.scheduledEvent.startAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-purple-700">
                      <MapPin className="h-4 w-4" />
                      <span>{request.scheduledEvent.location}</span>
                    </div>
                  </div>
                </div>
              )}

              {request.notes && (
                <div className="rounded-md bg-yellow-50 p-3">
                  <h4 className="text-sm font-medium text-yellow-800">Notizen</h4>
                  <p className="mt-1 text-sm text-yellow-700">{request.notes}</p>
                </div>
              )}

              {request.photos.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Fotos</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {request.photos.map((photo, i) => (
                      <div key={i} className="relative h-24 w-full">
                        <Image
                          src={photo}
                          alt={`Foto ${i + 1}`}
                          fill
                          className="rounded-md object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-400 space-y-1">
                <p>Eingereicht: {formatDateTime(request.createdAt)}</p>
                <p>Zuletzt aktualisiert: {formatDateTime(request.updatedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Volunteer Actions */}
        <VolunteerRequestActions
          request={{
            id: request.id,
            status: request.status,
            claimedByVolunteerId: request.claimedByVolunteerId,
            scheduledEventId: request.scheduledEventId,
            notes: request.notes,
          }}
          currentUserId={session!.user.id}
          allowedTransitions={allowedTransitions}
          availableEvents={events.map((e) => ({
            id: e.id,
            title: e.title,
            startAt: e.startAt.toISOString(),
            capacity: e.capacity,
            scheduledCount: e._count.scheduledItems,
          }))}
        />
      </div>
    </div>
  );
}
