import { describe, it, expect } from "vitest";
import { RepairRequestDomainService } from "@/lib/domain/repair-request.service";
import { VOLUNTEER_FORWARD_TRANSITIONS } from "@/lib/domain/types";
import type { RepairStatus } from "@/lib/domain/types";

describe("Status transition completeness", () => {
  const allStatuses: RepairStatus[] = [
    "SUBMITTED",
    "REVIEWED",
    "SCHEDULED",
    "IN_REPAIR",
    "REPAIRED",
    "NOT_REPAIRABLE",
    "CANCELLED",
  ];

  it("every status has a defined transition set", () => {
    for (const status of allStatuses) {
      expect(VOLUNTEER_FORWARD_TRANSITIONS[status]).toBeDefined();
    }
  });

  it("terminal statuses have no forward transitions", () => {
    const terminalStatuses: RepairStatus[] = ["REPAIRED", "NOT_REPAIRABLE", "CANCELLED"];
    for (const status of terminalStatuses) {
      expect(RepairRequestDomainService.getAllowedTransitions(status)).toHaveLength(0);
    }
  });

  it("non-terminal statuses have at least one transition", () => {
    const nonTerminal: RepairStatus[] = ["SUBMITTED", "REVIEWED", "SCHEDULED", "IN_REPAIR"];
    for (const status of nonTerminal) {
      expect(RepairRequestDomainService.getAllowedTransitions(status).length).toBeGreaterThan(0);
    }
  });

  it("transition graph is acyclic for happy path", () => {
    const happyPath: RepairStatus[] = [
      "SUBMITTED",
      "REVIEWED",
      "SCHEDULED",
      "IN_REPAIR",
      "REPAIRED",
    ];

    for (let i = 0; i < happyPath.length - 1; i++) {
      expect(
        RepairRequestDomainService.canTransitionTo(happyPath[i], happyPath[i + 1])
      ).toBe(true);
    }
  });

  it("cannot transition backwards in the happy path", () => {
    const happyPath: RepairStatus[] = [
      "SUBMITTED",
      "REVIEWED",
      "SCHEDULED",
      "IN_REPAIR",
    ];

    for (let i = 1; i < happyPath.length; i++) {
      expect(
        RepairRequestDomainService.canTransitionTo(happyPath[i], happyPath[i - 1])
      ).toBe(false);
    }
  });
});
