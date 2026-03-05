"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteRepairEvent } from "@/app/actions/repair-event.actions";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";

interface EventDeleteButtonProps {
  eventId: string;
}

export function EventDeleteButton({ eventId }: EventDeleteButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Möchten Sie diese Veranstaltung wirklich löschen? Alle eingeplanten Anfragen werden aus der Veranstaltung entfernt.")) {
      return;
    }

    setLoading(true);
    const result = await deleteRepairEvent(eventId);
    setLoading(false);

    if (result.error) {
      toast({ title: "Fehler", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Veranstaltung gelöscht" });
      router.push("/volunteer/events");
    }
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={loading}
    >
      <Trash2 className="mr-2 h-4 w-4" />
      {loading ? "Wird gelöscht..." : "Löschen"}
    </Button>
  );
}
