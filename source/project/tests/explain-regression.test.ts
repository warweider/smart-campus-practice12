// Practice #11 regression tests for the two fixed review findings (F1 and F2).
import { describe, it, expect } from 'vitest';
import { evaluate, type Booking } from '../src/availability';
import { buildExplainInput } from '../src/explain/contract';
import { createRequestGate } from '../src/explain/explainService';
import { mockExplainAdapter } from '../src/explain/mockAdapter';
import appSource from '../src/App.tsx?raw';

const NOW = 540;
const BOOKINGS: Booking[] = [{ start: 600, end: 660 }];
const ROOM = 'Room B-204';

describe('F1 no invented times for empty or invalid input (AC2)', () => {
  it('RX01 empty fields give no time range at all', async () => {
    const v = evaluate('', '', NOW, false, BOOKINGS);
    const i = buildExplainInput(ROOM, '', '', v);
    expect(i).toMatchObject({ start: null, end: null, reasonCode: 'INVALID_TIME', isAvailable: false });
    const out = await mockExplainAdapter(i);
    expect(out.explanation).not.toMatch(/\d\d:\d\d/);
  });
  it('RX02 an inverted range (720-700) is not rendered as "12:00-11:40"', async () => {
    const v = evaluate('720', '700', NOW, false, BOOKINGS);
    const i = buildExplainInput(ROOM, '720', '700', v);
    expect(i.start).toBeNull();
    const out = await mockExplainAdapter(i);
    expect(out.explanation).not.toMatch(/12:00|11:40/);
  });
  it('RX03 valid times are passed through unchanged with the checker decision', () => {
    const v = evaluate('630', '690', NOW, false, BOOKINGS);
    expect(buildExplainInput(ROOM, '630', '690', v)).toEqual({
      roomLabel: ROOM, start: 630, end: 690, isAvailable: false, reasonCode: 'OVERLAP',
    });
  });
  it('RX04 App.tsx no longer clamps times to 0 / 1440', () => {
    expect(appSource).not.toMatch(/\?\s*start\s*:\s*0/);
    expect(appSource).not.toMatch(/\?\s*end\s*:\s*1440/);
    expect(appSource).toMatch(/buildExplainInput\(/);
  });
});

describe('F2 a stale explanation never attaches to a newer check (AC2)', () => {
  it('RX05 only the latest request may publish its result', () => {
    const gate = createRequestGate();
    const a = gate.next();
    const b = gate.next();
    expect(gate.isCurrent(a)).toBe(false);
    expect(gate.isCurrent(b)).toBe(true);
  });
  it('RX06 a new check invalidates a request that is still in flight', () => {
    const gate = createRequestGate();
    const a = gate.next();
    gate.invalidate();
    expect(gate.isCurrent(a)).toBe(false);
  });
  it('RX07 App.tsx publishes an explanation only through the gate', () => {
    expect(appSource).toMatch(/isCurrent\(/);
    expect(appSource).toMatch(/invalidate\(\)/);
  });
});