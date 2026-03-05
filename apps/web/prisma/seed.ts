import { PrismaClient, Role, RepairCategory, RepairStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create citizen user
  const citizenPassword = await bcrypt.hash("citizen123", 10);
  const citizen = await prisma.user.upsert({
    where: { email: "citizen@example.com" },
    update: {},
    create: {
      email: "citizen@example.com",
      name: "Maria Müller",
      password: citizenPassword,
      phone: "+49 123 456789",
      role: Role.CITIZEN,
    },
  });

  // Create volunteer user
  const volunteerPassword = await bcrypt.hash("volunteer123", 10);
  const volunteer = await prisma.user.upsert({
    where: { email: "volunteer@example.com" },
    update: {},
    create: {
      email: "volunteer@example.com",
      name: "Hans Schmidt",
      password: volunteerPassword,
      phone: "+49 987 654321",
      role: Role.VOLUNTEER,
    },
  });

  // Create 2 future events
  const event1 = await prisma.repairEvent.upsert({
    where: { id: "event-seed-1" },
    update: {},
    create: {
      id: "event-seed-1",
      title: "Repair Café März 2026",
      location: "Gemeinschaftszentrum Mitte, Hauptstraße 1",
      startAt: new Date("2026-03-15T10:00:00"),
      endAt: new Date("2026-03-15T14:00:00"),
      capacity: 20,
      volunteerOwnerId: volunteer.id,
    },
  });

  const event2 = await prisma.repairEvent.upsert({
    where: { id: "event-seed-2" },
    update: {},
    create: {
      id: "event-seed-2",
      title: "Repair Café April 2026",
      location: "Nachbarschaftshaus West, Westendstraße 42",
      startAt: new Date("2026-04-12T10:00:00"),
      endAt: new Date("2026-04-12T14:00:00"),
      capacity: 15,
      volunteerOwnerId: volunteer.id,
    },
  });

  // Create 5 repair requests in mixed states
  await prisma.repairRequest.upsert({
    where: { id: "request-seed-1" },
    update: {},
    create: {
      id: "request-seed-1",
      title: "Toaster heizt nicht mehr",
      category: RepairCategory.SMALL_APPLIANCE,
      description: "Mein Toaster toastet seit zwei Wochen nicht mehr. Er schaltet sich ein, aber das Heizelement funktioniert nicht.",
      photos: [],
      status: RepairStatus.SUBMITTED,
      createdByUserId: citizen.id,
    },
  });

  await prisma.repairRequest.upsert({
    where: { id: "request-seed-2" },
    update: {},
    create: {
      id: "request-seed-2",
      title: "Fahrrad - Gangschaltung klemmt",
      category: RepairCategory.BIKE,
      description: "Die Gangschaltung meines Fahrrads klemmt bei Gang 3-5. Ich kann nicht mehr richtig schalten.",
      photos: [],
      status: RepairStatus.REVIEWED,
      createdByUserId: citizen.id,
      claimedByVolunteerId: volunteer.id,
    },
  });

  await prisma.repairRequest.upsert({
    where: { id: "request-seed-3" },
    update: {},
    create: {
      id: "request-seed-3",
      title: "Strickjacke - Ärmel einreißen",
      category: RepairCategory.TEXTILE,
      description: "Die Ärmel meiner Lieblingsstrickjacke haben sich an den Nähten aufgelöst. Kann man das reparieren?",
      photos: [],
      status: RepairStatus.SCHEDULED,
      createdByUserId: citizen.id,
      claimedByVolunteerId: volunteer.id,
      scheduledEventId: event1.id,
    },
  });

  await prisma.repairRequest.upsert({
    where: { id: "request-seed-4" },
    update: {},
    create: {
      id: "request-seed-4",
      title: "Laptop lädt nicht mehr",
      category: RepairCategory.ELECTRONICS,
      description: "Mein Laptop von 2019 lädt plötzlich nicht mehr. Das Ladekabel scheint in Ordnung zu sein.",
      photos: [],
      status: RepairStatus.IN_REPAIR,
      notes: "Wahrscheinlich defekter Ladeanschluss, Lötarbeit nötig",
      createdByUserId: citizen.id,
      claimedByVolunteerId: volunteer.id,
      scheduledEventId: event1.id,
    },
  });

  await prisma.repairRequest.upsert({
    where: { id: "request-seed-5" },
    update: {},
    create: {
      id: "request-seed-5",
      title: "Holzstuhl - Bein wackelt",
      category: RepairCategory.WOOD,
      description: "Ein Stuhlbein ist lose und wackelt stark. Der Stuhl ist über 50 Jahre alt und hat Sentimentalwert.",
      photos: [],
      status: RepairStatus.REPAIRED,
      notes: "Mit Holzleim und Klemmen erfolgreich repariert. Trocknungszeit 24h beachten.",
      createdByUserId: citizen.id,
      claimedByVolunteerId: volunteer.id,
      scheduledEventId: event1.id,
    },
  });

  console.log("✅ Seed completed!");
  console.log("  Citizen: citizen@example.com / citizen123");
  console.log("  Volunteer: volunteer@example.com / volunteer123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
