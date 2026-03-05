"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createRepairEvent } from "@/app/actions/repair-event.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function NewEventPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await createRepairEvent(formData);

      if (result.error) {
        setError(result.error);
      } else {
        router.push("/volunteer/events");
      }
    } catch {
      setError("Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
    } finally {
      setLoading(false);
    }
  }

  // Default dates: next Saturday
  const nextSaturday = new Date();
  nextSaturday.setDate(nextSaturday.getDate() + ((6 - nextSaturday.getDay() + 7) % 7 || 7));
  const defaultStart = new Date(nextSaturday);
  defaultStart.setHours(10, 0, 0, 0);
  const defaultEnd = new Date(nextSaturday);
  defaultEnd.setHours(14, 0, 0, 0);

  const toDateTimeLocal = (d: Date) =>
    d.toISOString().slice(0, 16);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/volunteer/events">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Neue Veranstaltung erstellen</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Titel *</Label>
              <Input
                id="title"
                name="title"
                placeholder="z.B. Repair Café März 2026"
                required
                minLength={3}
                defaultValue=""
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Ort *</Label>
              <Input
                id="location"
                name="location"
                placeholder="z.B. Gemeinschaftszentrum Mitte, Hauptstraße 1"
                required
                minLength={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startAt">Beginn *</Label>
                <Input
                  id="startAt"
                  name="startAt"
                  type="datetime-local"
                  required
                  defaultValue={toDateTimeLocal(defaultStart)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endAt">Ende *</Label>
                <Input
                  id="endAt"
                  name="endAt"
                  type="datetime-local"
                  required
                  defaultValue={toDateTimeLocal(defaultEnd)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Kapazität (max. Reparaturen) *</Label>
              <Input
                id="capacity"
                name="capacity"
                type="number"
                min={1}
                max={100}
                defaultValue={20}
                required
              />
              <p className="text-xs text-gray-500">
                Maximale Anzahl an Reparaturanfragen für diese Veranstaltung
              </p>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Wird erstellt..." : "Veranstaltung erstellen"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/volunteer/events">Abbrechen</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
