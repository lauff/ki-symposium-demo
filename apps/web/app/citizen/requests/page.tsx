import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Wrench } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { STATUS_LABELS, STATUS_COLORS, CATEGORY_LABELS } from "@/lib/domain/types";

async function getMyRequests(userId: string) {
  return prisma.repairRequest.findMany({
    where: { createdByUserId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      scheduledEvent: { select: { title: true, startAt: true } },
    },
  });
}

export default async function CitizenRequestsPage() {
  const session = await auth();
  const requests = await getMyRequests(session!.user.id);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meine Reparaturanfragen</h1>
          <p className="mt-1 text-sm text-gray-600">
            {requests.length} Anfrage{requests.length !== 1 ? "n" : ""}
          </p>
        </div>
        <Button asChild>
          <Link href="/citizen/requests/new">
            <Plus className="mr-2 h-4 w-4" />
            Neue Anfrage
          </Link>
        </Button>
      </div>

      {requests.length === 0 ? (
        <div className="py-20 text-center">
          <Wrench className="mx-auto mb-4 h-12 w-12 text-gray-400" />
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            Keine Anfragen vorhanden
          </h3>
          <p className="mb-6 text-sm text-gray-500">
            Stellen Sie Ihre erste Reparaturanfrage!
          </p>
          <Button asChild>
            <Link href="/citizen/requests/new">
              <Plus className="mr-2 h-4 w-4" />
              Erste Anfrage stellen
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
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
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {request.description}
                    </p>
                    {request.scheduledEvent && (
                      <p className="mt-1 text-xs text-purple-700">
                        📅 Eingeplant: {request.scheduledEvent.title} am{" "}
                        {formatDate(request.scheduledEvent.startAt)}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400">
                      Eingereicht: {formatDate(request.createdAt)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/citizen/requests/${request.id}`}>Details</Link>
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
