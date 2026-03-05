"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const eventSchema = z.object({
  title: z.string().min(3, "Titel muss mindestens 3 Zeichen haben"),
  location: z.string().min(3, "Ort muss mindestens 3 Zeichen haben"),
  startAt: z.string().refine((val) => !isNaN(Date.parse(val)), "Ungültiges Datum"),
  endAt: z.string().refine((val) => !isNaN(Date.parse(val)), "Ungültiges Datum"),
  capacity: z.coerce.number().min(1, "Kapazität muss mindestens 1 sein"),
});

export async function createRepairEvent(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const data = {
    title: formData.get("title") as string,
    location: formData.get("location") as string,
    startAt: formData.get("startAt") as string,
    endAt: formData.get("endAt") as string,
    capacity: formData.get("capacity") as string,
  };

  const parsed = eventSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Ungültige Eingabe" };
  }

  const startAt = new Date(parsed.data.startAt);
  const endAt = new Date(parsed.data.endAt);

  if (endAt <= startAt) {
    return { error: "Endzeit muss nach der Startzeit liegen" };
  }

  const event = await prisma.repairEvent.create({
    data: {
      title: parsed.data.title,
      location: parsed.data.location,
      startAt,
      endAt,
      capacity: parsed.data.capacity,
      volunteerOwnerId: session.user.id,
    },
  });

  revalidatePath("/volunteer/events");
  return { success: true, id: event.id };
}

export async function updateRepairEvent(eventId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const event = await prisma.repairEvent.findUnique({ where: { id: eventId } });
  if (!event) return { error: "Veranstaltung nicht gefunden" };
  if (event.volunteerOwnerId !== session.user.id) {
    return { error: "Nur der Ersteller kann diese Veranstaltung bearbeiten" };
  }

  const data = {
    title: formData.get("title") as string,
    location: formData.get("location") as string,
    startAt: formData.get("startAt") as string,
    endAt: formData.get("endAt") as string,
    capacity: formData.get("capacity") as string,
  };

  const parsed = eventSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Ungültige Eingabe" };
  }

  const startAt = new Date(parsed.data.startAt);
  const endAt = new Date(parsed.data.endAt);

  if (endAt <= startAt) {
    return { error: "Endzeit muss nach der Startzeit liegen" };
  }

  await prisma.repairEvent.update({
    where: { id: eventId },
    data: {
      title: parsed.data.title,
      location: parsed.data.location,
      startAt,
      endAt,
      capacity: parsed.data.capacity,
    },
  });

  revalidatePath("/volunteer/events");
  revalidatePath(`/volunteer/events/${eventId}`);
  return { success: true };
}

export async function deleteRepairEvent(eventId: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VOLUNTEER") {
    return { error: "Nicht autorisiert" };
  }

  const event = await prisma.repairEvent.findUnique({
    where: { id: eventId },
    include: { scheduledItems: true },
  });

  if (!event) return { error: "Veranstaltung nicht gefunden" };
  if (event.volunteerOwnerId !== session.user.id) {
    return { error: "Nur der Ersteller kann diese Veranstaltung löschen" };
  }

  // Unschedule items
  if (event.scheduledItems.length > 0) {
    await prisma.repairRequest.updateMany({
      where: { scheduledEventId: eventId },
      data: { scheduledEventId: null, status: "REVIEWED" },
    });
  }

  await prisma.repairEvent.delete({ where: { id: eventId } });

  revalidatePath("/volunteer/events");
  return { success: true };
}
