// Domain types separate from Prisma persistence models

export type UserRole = "CITIZEN" | "VOLUNTEER";

export type RepairCategory =
  | "ELECTRONICS"
  | "SMALL_APPLIANCE"
  | "TEXTILE"
  | "BIKE"
  | "WOOD"
  | "OTHER";

export type RepairStatus =
  | "SUBMITTED"
  | "REVIEWED"
  | "SCHEDULED"
  | "IN_REPAIR"
  | "REPAIRED"
  | "NOT_REPAIRABLE"
  | "CANCELLED";

export interface DomainUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  createdAt: Date;
}

export interface DomainRepairRequest {
  id: string;
  title: string;
  category: RepairCategory;
  description: string;
  photos: string[];
  status: RepairStatus;
  notes?: string | null;
  createdByUserId: string;
  createdBy?: DomainUser;
  claimedByVolunteerId?: string | null;
  claimedBy?: DomainUser | null;
  scheduledEventId?: string | null;
  scheduledEvent?: DomainRepairEvent | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DomainRepairEvent {
  id: string;
  title: string;
  location: string;
  startAt: Date;
  endAt: Date;
  capacity: number;
  volunteerOwnerId: string;
  volunteerOwner?: DomainUser;
  scheduledItems?: DomainRepairRequest[];
  createdAt: Date;
  updatedAt: Date;
}

// Status transition rules
export const CITIZEN_CANCELLABLE_STATUSES: RepairStatus[] = [
  "SUBMITTED",
  "REVIEWED",
  "SCHEDULED",
];

export const VOLUNTEER_FORWARD_TRANSITIONS: Record<RepairStatus, RepairStatus[]> = {
  SUBMITTED: ["REVIEWED", "CANCELLED"],
  REVIEWED: ["SCHEDULED", "CANCELLED"],
  SCHEDULED: ["IN_REPAIR", "CANCELLED"],
  IN_REPAIR: ["REPAIRED", "NOT_REPAIRABLE"],
  REPAIRED: [],
  NOT_REPAIRABLE: [],
  CANCELLED: [],
};

export const STATUS_LABELS: Record<RepairStatus, string> = {
  SUBMITTED: "Eingereicht",
  REVIEWED: "Geprüft",
  SCHEDULED: "Eingeplant",
  IN_REPAIR: "In Reparatur",
  REPAIRED: "Repariert",
  NOT_REPAIRABLE: "Nicht reparierbar",
  CANCELLED: "Abgebrochen",
};

export const CATEGORY_LABELS: Record<RepairCategory, string> = {
  ELECTRONICS: "Elektronik",
  SMALL_APPLIANCE: "Kleines Gerät",
  TEXTILE: "Textilien",
  BIKE: "Fahrrad",
  WOOD: "Holz",
  OTHER: "Sonstiges",
};

export const STATUS_COLORS: Record<RepairStatus, string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  REVIEWED: "bg-yellow-100 text-yellow-800",
  SCHEDULED: "bg-purple-100 text-purple-800",
  IN_REPAIR: "bg-orange-100 text-orange-800",
  REPAIRED: "bg-green-100 text-green-800",
  NOT_REPAIRABLE: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-800",
};
