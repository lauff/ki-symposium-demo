"use client";

import { useState } from "react";
import {
  claimRepairRequest,
  unclaimRepairRequest,
  scheduleRepairRequest,
  updateRepairRequestStatus,
} from "@/app/actions/repair-request.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { STATUS_LABELS } from "@/lib/domain/types";
import { formatDateTime } from "@/lib/utils";

interface RequestActionsProps {
  request: {
    id: string;
    status: string;
    claimedByVolunteerId: string | null;
    scheduledEventId: string | null;
    notes: string | null;
  };
  currentUserId: string;
  allowedTransitions: string[];
  availableEvents: Array<{
    id: string;
    title: string;
    startAt: string;
    capacity: number;
    scheduledCount: number;
  }>;
}

export function VolunteerRequestActions({
  request,
  currentUserId,
  allowedTransitions,
  availableEvents,
}: RequestActionsProps) {
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState(request.notes ?? "");
  const [selectedEventId, setSelectedEventId] = useState("");

  const isClaimed = !!request.claimedByVolunteerId;
  const isClaimedByMe = request.claimedByVolunteerId === currentUserId;

  async function handleClaim() {
    setLoading(true);
    const result = await claimRepairRequest(request.id);
    setLoading(false);
    if (result.error) {
      toast({ title: "Fehler", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Anfrage beansprucht", description: "Sie haben diese Anfrage übernommen." });
    }
  }

  async function handleUnclaim() {
    if (!confirm("Möchten Sie diese Anfrage freigeben?")) return;
    setLoading(true);
    const result = await unclaimRepairRequest(request.id);
    setLoading(false);
    if (result.error) {
      toast({ title: "Fehler", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Anfrage freigegeben" });
    }
  }

  async function handleSchedule() {
    if (!selectedEventId) {
      toast({ title: "Bitte wählen Sie eine Veranstaltung aus.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const result = await scheduleRepairRequest(request.id, selectedEventId);
    setLoading(false);
    if (result.error) {
      toast({ title: "Fehler", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Eingeplant", description: "Die Anfrage wurde erfolgreich eingeplant." });
    }
  }

  async function handleStatusChange(newStatus: string) {
    setLoading(true);
    const result = await updateRepairRequestStatus(request.id, newStatus, notes || undefined);
    setLoading(false);
    if (result.error) {
      toast({ title: "Fehler", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Status aktualisiert", description: `Status geändert zu: ${STATUS_LABELS[newStatus as keyof typeof STATUS_LABELS]}` });
    }
  }

  const filteredEvents = availableEvents.filter(
    (e) => e.scheduledCount < e.capacity
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Aktionen</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Claim/Unclaim */}
        {!isClaimed && (
          <div>
            <p className="text-sm text-gray-600 mb-2">
              Diese Anfrage wurde noch nicht beansprucht.
            </p>
            <Button onClick={handleClaim} disabled={loading}>
              Anfrage übernehmen
            </Button>
          </div>
        )}

        {isClaimed && isClaimedByMe && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleUnclaim} disabled={loading} size="sm">
              Anfrage freigeben
            </Button>
          </div>
        )}

        {/* Schedule */}
        {isClaimedByMe && !request.scheduledEventId && (
          ["REVIEWED", "SUBMITTED"].includes(request.status) && filteredEvents.length > 0
        ) && (
          <div className="space-y-2">
            <Label>Veranstaltung einplanen</Label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Veranstaltung wählen...</option>
              {filteredEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title} ({formatDateTime(event.startAt)}) –{" "}
                  {event.capacity - event.scheduledCount} Plätze frei
                </option>
              ))}
            </select>
            <Button onClick={handleSchedule} disabled={loading || !selectedEventId} size="sm">
              Einplanen
            </Button>
          </div>
        )}

        {/* Notes */}
        {isClaimedByMe && (
          <div className="space-y-2">
            <Label htmlFor="notes">Notizen</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Reparaturnotizen, Diagnose..."
              rows={3}
            />
          </div>
        )}

        {/* Status Transitions */}
        {isClaimedByMe && allowedTransitions.length > 0 && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Status ändern:</p>
            <div className="flex flex-wrap gap-2">
              {allowedTransitions.map((status) => (
                <Button
                  key={status}
                  variant="outline"
                  size="sm"
                  onClick={() => handleStatusChange(status)}
                  disabled={loading}
                >
                  → {STATUS_LABELS[status as keyof typeof STATUS_LABELS]}
                </Button>
              ))}
            </div>
          </div>
        )}

        {!isClaimedByMe && isClaimed && (
          <p className="text-sm text-gray-500 italic">
            Diese Anfrage wird von einem anderen Helfer bearbeitet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
