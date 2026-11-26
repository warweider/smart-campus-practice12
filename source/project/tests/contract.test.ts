import { describe, it, expect, beforeEach } from 'vitest';
import { checkContract, type ContractInput } from '../src/contract';
import type { Booking } from '../src/availability';

// Practice #12 shared test set T1-T8 (same inputs are used in the Appsmith app).
const NOW = 540; // 09:00
let bookings: Booking[];
let snapshot: Booking[];
const req = (start: string, duration: string, blocked = false): ContractInput => ({ start, duration, blocked });

beforeEach(() => {
  bookings = [{ start: 600, end: 660 }]; // fictional booking 10:00-11:00
  snapshot = structuredClone(bookings);
});

describe('Practice #12 shared contract T1-T8', () => {
  it('T1 valid free interval -> Available', () => {
    expect(checkContract(req('700', '60'), NOW, bookings)).toMatchObject({ isAvailable: true, reasonCode: 'AVAILABLE' });
  });
  it('T2 overlap with an existing booking -> Unavailable', () => {
    expect(checkContract(req('630', '60'), NOW, bookings)).toMatchObject({ isAvailable: false, reasonCode: 'OVERLAP' });
  });
  it('T3 blocked room -> Unavailable', () => {
    expect(checkContract(req('700', '60', true), NOW, bookings)).toMatchObject({ isAvailable: false, reasonCode: 'BLOCKED' });
  });
  it('T4 duration = 0 -> validation error', () => {
    expect(checkContract(req('700', '0'), NOW, bookings).reasonCode).toBe('INVALID_DURATION');
  });
  it('T5 duration = 121 -> validation error', () => {
    expect(checkContract(req('700', '121'), NOW, bookings).reasonCode).toBe('INVALID_DURATION');
  });
  it('T6 past start time -> validation error', () => {
    expect(checkContract(req('480', '60'), NOW, bookings).reasonCode).toBe('PAST_TIME');
  });
  it('T7 adjacent non-overlapping interval -> Available', () => {
    expect(checkContract(req('660', '60'), NOW, bookings)).toMatchObject({ isAvailable: true, reasonCode: 'AVAILABLE' });
  });
  it('T8 booking data unchanged after checks', () => {
    for (const [s, d, b] of [['700', '60', false], ['630', '60', false], ['700', '60', true], ['700', '0', false],
      ['700', '121', false], ['480', '60', false], ['660', '60', false]] as const) {
      checkContract(req(s, d, b), NOW, bookings);
    }
    expect(bookings).toEqual(snapshot);
  });
  it('extra: 120 minutes is allowed, non-numeric and out-of-day input is rejected', () => {
    expect(checkContract(req('800', '120'), NOW, bookings).reasonCode).toBe('AVAILABLE');
    expect(checkContract(req('abc', '60'), NOW, bookings).reasonCode).toBe('INVALID_INPUT');
    expect(checkContract(req('-5', '60'), NOW, bookings).reasonCode).toBe('INVALID_INPUT');
    expect(checkContract(req('1400', '60'), NOW, bookings).reasonCode).toBe('INVALID_INPUT');
    expect(checkContract(req('', ''), NOW, bookings).reasonCode).toBe('INVALID_INPUT');
  });
});
