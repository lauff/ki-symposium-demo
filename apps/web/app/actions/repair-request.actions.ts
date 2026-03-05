"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RepairRequestDomainService } from "@/lib/domain/repair-request.service";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { uploadFile } from "@/lib/upload.service";

const createRequestSchema = z.object({
  title: z.string().min(3, "Titel muss mindestens 3 Zeichen haben"),
  category: z.enum(["ELECTRONICS", "SMALL_APPLIANCE", "TEXTILE", "BIKE", "WOOD", "OTHER"]),
  description: z.string().min(10, "Beschreibung muss mindestens 10 Zeichen haben"),
});

export async function createRepairRequest(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "CITIZEN") {
    return { error: "Nicht autorisiert" };
  }

  const data = {
    title: formData.get("title") as string,
    category: formData.get("category") as string,
    description: formData.get("description") as string,
  };

  const parsed = createRequestSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Ungültige Eingabe" };
  }

  // Handle photo uploads
  const photos: string[] = [];
  const photoFiles = formData.getAll("photos") as File[];
  for (const file of photoFiles) {
    if (file.size > 0) {
      const result = await uploadFile(file);
      if ("error" in result) {
        return { error: result.error };
      }
      photos.push(result.url);
    }
  }

  const request = await prisma.repairRequest.create({
    data: {
      title: parsed.data.title,
      category: parsed.data.category,
      description: parsed.data.description,
      photos,
      createdByUserId: session.user.id,
    },
  });

  revalidatePath("/citizen/requests");
  return { success: true, id: request.id };
}

export async function cancelRepairRequest(requestId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Nicht autorisiert" };

  const request = await prisma.repairRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) return { error: "Anfrage nicht gefunden" };

  if (session.user.role === "CITIZEN" && request.createdByUserId !== session.user.id) {
    return { error: "Nicht autorisiert" };
  }

  if (!RepairRequestDomainService.canCitizenCancel(request.status)) {
    return { error: "Diese Anfrage kann nicht mehr storniert werden" };
  }

  await prisma.repairRequest.update({
    where: { id: requestId },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/citizen/requests");
  revalidatePath(`/citizen/requests/${requestId}`);
  return { success: true };
}

export async function claimRepairRequest(requestId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const request = await prisma.repairRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) return { error: "Anfrage nicht gefunden" };
  if (request.claimedByVolunteerId) return { error: "Anfrage bereits beansprucht" };

  await prisma.repairRequest.update({
    where: { id: requestId },
    data: {
      claimedByVolunteerId: session.user.id,
      status: "REVIEWED",
    },
  });

  revalidatePath("/volunteer/requests");
  revalidatePath(`/volunteer/requests/${requestId}`);
  return { success: true };
}

export async function unclaimRepairRequest(requestId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const request = await prisma.repairRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) return { error: "Anfrage nicht gefunden" };
  if (request.claimedByVolunteerId !== session.user.id) {
    return { error: "Sie haben diese Anfrage nicht beansprucht" };
  }

  await prisma.repairRequest.update({
    where: { id: requestId },
    data: {
      claimedByVolunteerId: null,
      status: "SUBMITTED",
      scheduledEventId: null,
    },
  });

  revalidatePath("/volunteer/requests");
  revalidatePath(`/volunteer/requests/${requestId}`);
  return { success: true };
}

export async function scheduleRepairRequest(requestId: string, eventId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const [request, event] = await Promise.all([
    prisma.repairRequest.findUnique({ where: { id: requestId } }),
    prisma.repairEvent.findUnique({
      where: { id: eventId },
      include: { scheduledItems: { where: { status: { not: "CANCELLED" } } } },
    }),
  ]);

  if (!request) return { error: "Anfrage nicht gefunden" };
  if (!event) return { error: "Veranstaltung nicht gefunden" };

  const capacityCheck = RepairRequestDomainService.validateSchedulingCapacity(
    event.capacity,
    event.scheduledItems.length
  );
  if (!capacityCheck.valid) return { error: capacityCheck.error };

  await prisma.repairRequest.update({
    where: { id: requestId },
    data: {
      scheduledEventId: eventId,
      status: "SCHEDULED",
    },
  });

  revalidatePath("/volunteer/requests");
  revalidatePath(`/volunteer/requests/${requestId}`);
  revalidatePath(`/volunteer/events/${eventId}`);
  return { success: true };
}

export async function updateRepairRequestStatus(
  requestId: string,
  newStatus: string,
  notes?: string
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const request = await prisma.repairRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) return { error: "Anfrage nicht gefunden" };

  if (!RepairRequestDomainService.canTransitionTo(request.status, newStatus as any)) {
    return { error: `Ungültiger Statuswechsel von ${request.status} zu ${newStatus}` };
  }

  if (newStatus === "IN_REPAIR" && !request.scheduledEventId) {
    return { error: "Anfrage muss zuerst einer Veranstaltung zugewiesen werden" };
  }

  await prisma.repairRequest.update({
    where: { id: requestId },
    data: {
      status: newStatus as any,
      notes: notes || request.notes,
    },
  });

  revalidatePath("/volunteer/requests");
  revalidatePath(`/volunteer/requests/${requestId}`);
  return { success: true };
}
