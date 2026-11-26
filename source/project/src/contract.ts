// Shared Practice #12 contract: start time + duration -> { isAvailable, reasonCode, message }.
// Layering: (1) validation here, (2) availability calculation in src/availability.ts (unchanged),
// (3) presentation in src/App.tsx. The booking rules themselves are NOT re-implemented here.
import { evaluate, MAX_DURATION, type Booking } from './availability';

export type ReasonCode =
  | 'AVAILABLE'
  | 'OVERLAP'
  | 'BLOCKED'
  | 'INVALID_INPUT'
  | 'INVALID_DURATION'
  | 'PAST_TIME';

export interface ContractInput {
  start: string; // minutes after midnight, raw user text
  duration: string; // minutes, raw user text
  blocked: boolean;
}

export interface ContractOutput {
  isAvailable: boolean;
  reasonCode: ReasonCode;
  message: string;
}

const INT = /^-?\d+$/;

/** Step 1: validation of the contract-specific input (duration). Returns null when valid. */
export function validateContractInput(input: ContractInput): ContractOutput | null {
  const s = input.start.trim();
  const d = input.duration.trim();
  if (s === '' || d === '') {
    return { isAvailable: false, reasonCode: 'INVALID_INPUT', message: 'Please enter both a start time and a duration.' };
  }
  if (input.blocked) return null; // same order as evaluate(): a blocked room wins over later checks
  if (!INT.test(s) || !INT.test(d)) {
    return { isAvailable: false, reasonCode: 'INVALID_INPUT', message: 'Start and duration must be whole numbers of minutes.' };
  }
  const dur = Number(d);
  if (dur <= 0 || dur > MAX_DURATION) {
    return { isAvailable: false, reasonCode: 'INVALID_DURATION', message: `Duration must be between 1 and ${MAX_DURATION} minutes.` };
  }
  return null;
}

/** Steps 1 + 2: validate, then delegate the decision to the existing rule engine. */
export function checkContract(input: ContractInput, now: number, bookings: Booking[]): ContractOutput {
  const invalid = validateContractInput(input);
  if (invalid) return invalid;
  const start = Number(input.start.trim());
  const end = start + Number(input.duration.trim());
  const v = evaluate(String(start), String(end), now, input.blocked, bookings);
  if (v.kind === 'available') return { isAvailable: true, reasonCode: 'AVAILABLE', message: 'The room is available for this time.' };
  if (v.kind === 'unavailable') {
    return { isAvailable: false, reasonCode: input.blocked ? 'BLOCKED' : 'OVERLAP', message: v.reason };
  }
  const inDay = start >= 0 && end <= 1440;
  return { isAvailable: false, reasonCode: inDay && start <= now ? 'PAST_TIME' : 'INVALID_INPUT', message: v.reason };
}
