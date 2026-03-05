import {
  RepairStatus,
  CITIZEN_CANCELLABLE_STATUSES,
  VOLUNTEER_FORWARD_TRANSITIONS,
} from "./types";

export class RepairRequestDomainService {
  /**
   * Check if a citizen can cancel a repair request
   */
  static canCitizenCancel(status: RepairStatus): boolean {
    return CITIZEN_CANCELLABLE_STATUSES.includes(status);
  }

  /**
   * Check if a volunteer can transition to a given status
   */
  static canTransitionTo(
    currentStatus: RepairStatus,
    targetStatus: RepairStatus
  ): boolean {
    const allowed = VOLUNTEER_FORWARD_TRANSITIONS[currentStatus];
    return allowed.includes(targetStatus);
  }

  /**
   * Get allowed next statuses for a volunteer
   */
  static getAllowedTransitions(currentStatus: RepairStatus): RepairStatus[] {
    return VOLUNTEER_FORWARD_TRANSITIONS[currentStatus] ?? [];
  }

  /**
   * Check if a request can be scheduled into an event
   * Must be in REVIEWED status (or SUBMITTED for direct scheduling)
   */
  static canBeScheduled(status: RepairStatus): boolean {
    return status === "REVIEWED" || status === "SUBMITTED";
  }

  /**
   * Validate scheduling: event must have remaining capacity
   */
  static validateSchedulingCapacity(
    eventCapacity: number,
    currentScheduledCount: number
  ): { valid: boolean; error?: string } {
    if (currentScheduledCount >= eventCapacity) {
      return {
        valid: false,
        error: `Event hat keine freien Plätze mehr (Kapazität: ${eventCapacity})`,
      };
    }
    return { valid: true };
  }

  /**
   * Check if a request requires an event to be set to IN_REPAIR
   */
  static requiresEventForInRepair(scheduledEventId: string | null | undefined): boolean {
    return !scheduledEventId;
  }
}
