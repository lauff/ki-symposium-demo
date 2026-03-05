import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  CATEGORY_LABELS,
  RepairStatus,
  CITIZEN_CANCELLABLE_STATUSES,
} from "@/lib/domain/types";
import { CancelRequestButton } from "@/components/citizen/cancel-request-button";

const STATUS_TIMELINE: RepairStatus[] = [
  "SUBMITTED",
  "REVIEWED",
  "SCHEDULED",
  "IN_REPAIR",
  "REPAIRED",
];

async function getRequest(id: string, userId: string) {
  return prisma.repairRequest.findFirst({
    where: { id, createdByUserId: userId },
    include: {
      scheduledEvent: true,
      claimedBy: { select: { name: true } },
    },
  });
}

export default async function CitizenRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;
  const request = await getRequest(id, session!.user.id);

  if (!request) notFound();

  const canCancel = CITIZEN_CANCELLABLE_STATUSES.includes(request.status);
  const currentStatusIndex = STATUS_TIMELINE.indexOf(request.status as RepairStatus);
  const isCancelledOrNotRepairable =
    request.status === "CANCELLED" || request.status === "NOT_REPAIRABLE";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/citizen/requests">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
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
              {canCancel && (
                <CancelRequestButton requestId={request.id} />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700">Beschreibung</h4>
                <p className="mt-1 text-sm text-gray-600">{request.description}</p>
              </div>

              {request.notes && (
                <div className="rounded-md bg-yellow-50 p-3">
                  <h4 className="text-sm font-medium text-yellow-800">Notizen vom Helfer</h4>
                  <p className="mt-1 text-sm text-yellow-700">{request.notes}</p>
                </div>
              )}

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
                    <div className="flex items-center gap-2 text-sm text-purple-700">
                      <Calendar className="h-4 w-4" />
                      <span>{request.scheduledEvent.title}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-purple-700">
                      <span>📅</span>
                      <span>{formatDateTime(request.scheduledEvent.startAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-purple-700">
                      <MapPin className="h-4 w-4" />
                      <span>{request.scheduledEvent.location}</span>
                    </div>
                  </div>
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

        {/* Status Timeline */}
        {!isCancelledOrNotRepairable && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status-Verlauf</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                <div className="space-y-4">
                  {STATUS_TIMELINE.map((status, index) => {
                    const isDone = currentStatusIndex >= index;
                    const isCurrent = currentStatusIndex === index;
                    return (
                      <div key={status} className="relative flex items-center gap-4 pl-10">
                        <div
                          className={`absolute left-2 h-4 w-4 rounded-full border-2 ${
                            isDone
                              ? "border-primary bg-primary"
                              : "border-gray-300 bg-white"
                          }`}
                        />
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              isCurrent ? "text-primary" : isDone ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {STATUS_LABELS[status]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {isCancelledOrNotRepairable && (
          <Card className="border-gray-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
                    STATUS_COLORS[request.status]
                  }`}
                >
                  {STATUS_LABELS[request.status]}
                </span>
                <p className="mt-2 text-sm text-gray-500">
                  {request.status === "CANCELLED"
                    ? "Diese Anfrage wurde storniert."
                    : "Dieses Gerät konnte leider nicht repariert werden."}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
