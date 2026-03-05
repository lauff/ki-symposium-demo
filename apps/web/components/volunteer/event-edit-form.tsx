"use client";

import { useState } from "react";
import { updateRepairEvent } from "@/app/actions/repair-event.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Edit } from "lucide-react";

interface EventEditFormProps {
  event: {
    id: string;
    title: string;
    location: string;
    startAt: Date;
    endAt: Date;
    capacity: number;
  };
}

const toDateTimeLocal = (d: Date) =>
  new Date(d).toISOString().slice(0, 16);

export function EventEditForm({ event }: EventEditFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await updateRepairEvent(event.id, formData);

      if (result.error) {
        setError(result.error);
      } else {
        toast({ title: "Gespeichert", description: "Die Veranstaltung wurde aktualisiert." });
        setOpen(false);
      }
    } catch {
      setError("Ein Fehler ist aufgetreten.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Edit className="mr-2 h-4 w-4" />
        Veranstaltung bearbeiten
      </Button>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Veranstaltung bearbeiten</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="edit-title">Titel *</Label>
            <Input
              id="edit-title"
              name="title"
              defaultValue={event.title}
              required
              minLength={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-location">Ort *</Label>
            <Input
              id="edit-location"
              name="location"
              defaultValue={event.location}
              required
              minLength={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-startAt">Beginn *</Label>
              <Input
                id="edit-startAt"
                name="startAt"
                type="datetime-local"
                defaultValue={toDateTimeLocal(event.startAt)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-endAt">Ende *</Label>
              <Input
                id="edit-endAt"
                name="endAt"
                type="datetime-local"
                defaultValue={toDateTimeLocal(event.endAt)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-capacity">Kapazität *</Label>
            <Input
              id="edit-capacity"
              name="capacity"
              type="number"
              min={1}
              defaultValue={event.capacity}
              required
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Wird gespeichert..." : "Speichern"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
