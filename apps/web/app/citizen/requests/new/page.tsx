"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createRepairRequest } from "@/app/actions/repair-request.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Upload } from "lucide-react";

const CATEGORIES = [
  { value: "ELECTRONICS", label: "Elektronik" },
  { value: "SMALL_APPLIANCE", label: "Kleines Gerät" },
  { value: "TEXTILE", label: "Textilien" },
  { value: "BIKE", label: "Fahrrad" },
  { value: "WOOD", label: "Holz" },
  { value: "OTHER", label: "Sonstiges" },
];

export default function NewRequestPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await createRepairRequest(formData);

      if (result.error) {
        setError(result.error);
      } else {
        router.push("/citizen/requests");
      }
    } catch {
      setError("Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
    } finally {
      setLoading(false);
    }
  }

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

      <Card>
        <CardHeader>
          <CardTitle>Neue Reparaturanfrage</CardTitle>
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
                placeholder="z.B. Toaster heizt nicht mehr"
                required
                minLength={3}
              />
              <p className="text-xs text-gray-500">
                Kurze Beschreibung des Defekts
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategorie *</Label>
              <select
                id="category"
                name="category"
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">Bitte wählen...</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Beschreibung *</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Beschreiben Sie das Problem so detailliert wie möglich: Wie lange existiert das Problem? Was haben Sie bereits versucht? Wann genau tritt es auf?"
                required
                minLength={10}
                rows={5}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="photos">Fotos (optional)</Label>
              <div className="rounded-md border border-dashed border-gray-300 p-6 text-center">
                <Upload className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                <p className="text-sm text-gray-600 mb-2">
                  Fügen Sie Fotos des defekten Geräts hinzu
                </p>
                <Input
                  id="photos"
                  name="photos"
                  type="file"
                  accept="image/*"
                  multiple
                  className="cursor-pointer"
                />
                <p className="mt-2 text-xs text-gray-400">
                  JPG, PNG, WEBP bis 4MB pro Datei
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Anfrage wird gesendet..." : "Anfrage einreichen"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/citizen/requests">Abbrechen</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
