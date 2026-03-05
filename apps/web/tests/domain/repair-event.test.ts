import { describe, it, expect } from "vitest";
import { RepairRequestDomainService } from "@/lib/domain/repair-request.service";

describe("RepairEvent domain rules", () => {
  describe("Capacity enforcement", () => {
    it("allows scheduling when capacity has space", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(20, 15);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("rejects when at exactly capacity", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(20, 20);
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("error message includes the capacity limit", () => {
      const result = RepairRequestDomainService.validateSchedulingCapacity(15, 15);
      expect(result.error).toContain("15");
    });
  });

  describe("Status transition rules", () => {
    it("IN_REPAIR requires a scheduled event", () => {
      expect(RepairRequestDomainService.requiresEventForInRepair(null)).toBe(true);
      expect(RepairRequestDomainService.requiresEventForInRepair(undefined)).toBe(true);
      expect(RepairRequestDomainService.requiresEventForInRepair("some-event-id")).toBe(false);
    });
  });
});
