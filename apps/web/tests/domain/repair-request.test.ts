import { describe, it, expect } from "vitest";
import { RepairRequestDomainService } from "@/lib/domain/repair-request.service";
import type { RepairStatus } from "@/lib/domain/types";

describe("RepairRequestDomainService", () => {
  describe("canCitizenCancel", () => {
    it("allows cancellation in SUBMITTED status", () => {
      expect(RepairRequestDomainService.canCitizenCancel("SUBMITTED")).toBe(true);
    });

    it("allows cancellation in REVIEWED status", () => {
      expect(RepairRequestDomainService.canCitizenCancel("REVIEWED")).toBe(true);
    });

    it("allows cancellation in SCHEDULED status", () => {
      expect(RepairRequestDomainService.canCitizenCancel("SCHEDULED")).toBe(true);
    });

    it("prevents cancellation in IN_REPAIR status", () => {
      expect(RepairRequestDomainService.canCitizenCancel("IN_REPAIR")).toBe(false);
    });

    it("prevents cancellation in REPAIRED status", () => {
      expect(RepairRequestDomainService.canCitizenCancel("REPAIRED")).toBe(false);
    });

    it("prevents cancellation in NOT_REPAIRABLE status", () => {
      expect(RepairRequestDomainService.canCitizenCancel("NOT_REPAIRABLE")).toBe(false);
    });
  });

  describe("canTransitionTo", () => {
    it("allows SUBMITTED → REVIEWED", () => {
      expect(RepairRequestDomainService.canTransitionTo("SUBMITTED", "REVIEWED")).toBe(true);
    });

    it("allows SUBMITTED → CANCELLED", () => {
      expect(RepairRequestDomainService.canTransitionTo("SUBMITTED", "CANCELLED")).toBe(true);
    });

    it("prevents SUBMITTED → IN_REPAIR (skip)", () => {
      expect(RepairRequestDomainService.canTransitionTo("SUBMITTED", "IN_REPAIR")).toBe(false);
    });

    it("allows REVIEWED → SCHEDULED", () => {
      expect(RepairRequestDomainService.canTransitionTo("REVIEWED", "SCHEDULED")).toBe(true);
    });

    it("allows SCHEDULED → IN_REPAIR", () => {
      expect(RepairRequestDomainService.canTransitionTo("SCHEDULED", "IN_REPAIR")).toBe(true);
    });

    it("allows IN_REPAIR → REPAIRED", () => {
      expect(RepairRequestDomainService.canTransitionTo("IN_REPAIR", "REPAIRED")).toBe(true);
    });

    it("allows IN_REPAIR → NOT_REPAIRABLE", () => {
      expect(RepairRequestDomainService.canTransitionTo("IN_REPAIR", "NOT_REPAIRABLE")).toBe(true);
    });

    it("prevents REPAIRED → SUBMITTED (backwards)", () => {
      expect(RepairRequestDomainService.canTransitionTo("REPAIRED", "SUBMITTED")).toBe(false);
    });

    it("prevents CANCELLED → anything", () => {
      const statuses: RepairStatus[] = ["SUBMITTED", "REVIEWED", "SCHEDULED", "IN_REPAIR", "REPAIRED", "NOT_REPAIRABLE"];
      for (const s of statuses) {
        expect(RepairRequestDomainService.canTransitionTo("CANCELLED", s)).toBe(false);
      }
    });
  });

  describe("validateSchedulingCapacity", () => {
    it("allows scheduling when capacity available", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(10, 5);
      expect(result.valid).toBe(true);
    });

    it("rejects scheduling when at capacity", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(10, 10);
      expect(result.valid).toBe(false);
      expect(result.error).toContain("10");
    });

    it("rejects scheduling when over capacity", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(5, 6);
      expect(result.valid).toBe(false);
    });

    it("allows first item when capacity is 1", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(1, 0);
      expect(result.valid).toBe(true);
    });

    it("rejects second item when capacity is 1", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(1, 1);
      expect(result.valid).toBe(false);
    });
  });

  describe("canBeScheduled", () => {
    it("allows scheduling for REVIEWED status", () => {
      expect(RepairRequestDomainService.canBeScheduled("REVIEWED")).toBe(true);
    });

    it("allows scheduling for SUBMITTED status", () => {
      expect(RepairRequestDomainService.canBeScheduled("SUBMITTED")).toBe(true);
    });

    it("rejects scheduling for SCHEDULED status (already scheduled)", () => {
      expect(RepairRequestDomainService.canBeScheduled("SCHEDULED")).toBe(false);
    });

    it("rejects scheduling for REPAIRED status", () => {
      expect(RepairRequestDomainService.canBeScheduled("REPAIRED")).toBe(false);
    });
  });

  describe("requiresEventForInRepair", () => {
    it("returns true when no event scheduled", () => {
      expect(RepairRequestDomainService.requiresEventForInRepair(null)).toBe(true);
    });

    it("returns false when event is scheduled", () => {
      expect(RepairRequestDomainService.requiresEventForInRepair("event-id-123")).toBe(false);
    });
  });

  describe("getAllowedTransitions", () => {
    it("returns correct transitions for SUBMITTED", () => {
      const transitions = RepairRequestDomainService.getAllowedTransitions("SUBMITTED");
      expect(transitions).toContain("REVIEWED");
      expect(transitions).toContain("CANCELLED");
    });

    it("returns empty array for REPAIRED", () => {
      const transitions = RepairRequestDomainService.getAllowedTransitions("REPAIRED");
      expect(transitions).toHaveLength(0);
    });

    it("returns empty array for CANCELLED", () => {
      const transitions = RepairRequestDomainService.getAllowedTransitions("CANCELLED");
      expect(transitions).toHaveLength(0);
    });
  });
});
