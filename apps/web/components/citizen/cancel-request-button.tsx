"use client";

import { useState } from "react";
import { cancelRepairRequest } from "@/app/actions/repair-request.actions";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface CancelRequestButtonProps {
  requestId: string;
}

export function CancelRequestButton({ requestId }: CancelRequestButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    if (!confirm("Möchten Sie diese Anfrage wirklich stornieren?")) return;

    setLoading(true);
    try {
      const result = await cancelRepairRequest(requestId);
      if (result.error) {
        toast({ title: "Fehler", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Anfrage storniert", description: "Die Anfrage wurde erfolgreich storniert." });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleCancel}
      disabled={loading}
    >
      {loading ? "Wird storniert..." : "Stornieren"}
    </Button>
  );
}
