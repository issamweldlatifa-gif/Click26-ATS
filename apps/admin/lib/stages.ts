import type { ApplicationStatus } from "@click26/shared";

/**
 * The design model shows five stages. The database keeps eight statuses,
 * so each stage groups the statuses that mean the same thing for the team.
 */
export const STAGE_STATUSES: ApplicationStatus[][] = [
  ["new"],
  ["screening"],
  ["shortlisted", "interview"],
  ["offer", "hired"],
  ["rejected", "withdrawn"],
];

export const STAGE_OF: Record<ApplicationStatus, number> = {
  new: 0,
  screening: 1,
  shortlisted: 2,
  interview: 2,
  offer: 3,
  hired: 3,
  rejected: 4,
  withdrawn: 4,
};

/** Tag colour per stage, as in the model: amber for "under review", green for accepted, red for refused. */
export const STAGE_TAG = ["", "a", "", "g", "r"] as const;

export function stagesFilter(stage: number): ApplicationStatus[] | null {
  return Number.isInteger(stage) && stage >= 0 && stage < STAGE_STATUSES.length ? STAGE_STATUSES[stage] : null;
}
