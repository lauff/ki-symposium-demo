import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { STATUS_LABELS, STATUS_COLORS, CATEGORY_LABELS } from "@/lib/domain/types";
import { Wrench } from "lucide-react";

const ALL_STATUSES = [
  "SUBMITTED", "REVIEWED", "SCHEDULED", "IN_REPAIR", "REPAIRED", "NOT_REPAIRABLE", "CANCELLED"
] as const;

const ALL_CATEGORIES = [
  "ELECTRONICS", "SMALL_APPLIANCE", "TEXTILE", "BIKE", "WOOD", "OTHER"
] as const;

async function getRequests(status?: string, category?: string) {
  return prisma.repairRequest.findMany({
    where: {
      ...(status ? { status: status as any } : {}),
      ...(category ? { category: category as any } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { name: true, email: true } },
      claimedBy: { select: { name: true } },
      scheduledEvent: { select: { title: true, startAt: true } },
    },
  });
}

export default async function VolunteerRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string }>;
}) {
  const { status, category } = await searchParams;
  const requests = await getRequests(status, category);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Reparaturanfragen</h1>
        <p className="mt-1 text-sm text-gray-600">
          {requests.length} Anfrage{requests.length !== 1 ? "n" : ""}
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="text-sm font-medium text-gray-700 self-center">Status:</span>
          <Button
            variant={!status ? "default" : "outline"}
            size="sm"
            asChild
          >
            <Link href="/volunteer/requests">Alle</Link>
          </Button>
          {ALL_STATUSES.map((s) => (
            <Button
              key={s}
              variant={status === s ? "default" : "outline"}
              size="sm"
              asChild
            >
              <Link
                href={`/volunteer/requests?status=${s}${category ? `&category=${category}` : ""}`}
              >
                {STATUS_LABELS[s]}
              </Link>
            </Button>
          ))}
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="py-20 text-center">
          <Wrench className="mx-auto mb-4 h-12 w-12 text-gray-400" />
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            Keine Anfragen gefunden
          </h3>
          <p className="text-sm text-gray-500">
            {status ? `Keine Anfragen mit Status "${STATUS_LABELS[status as keyof typeof STATUS_LABELS]}"` : "Noch keine Anfragen vorhanden."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{request.title}</h3>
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
                    <p className="text-sm text-gray-600 truncate">
                      {request.description}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-400">
                      <span>Von: {request.createdBy.name}</span>
                      {request.claimedBy && (
                        <span>Helfer: {request.claimedBy.name}</span>
                      )}
                      {request.scheduledEvent && (
                        <span className="text-purple-600">
                          📅 {request.scheduledEvent.title}
                        </span>
                      )}
                      <span>{formatDate(request.createdAt)}</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/volunteer/requests/${request.id}`}>Details</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
