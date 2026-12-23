import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBookingCost } from '../lib/calculator.js';

test('typical off-peak guest booking without equipment', () => {
  const result = calculateBookingCost({
    hourlyRate: 1,
    startTime: '07:00',
    endTime: '09:00',
    memberType: 'guest',
    equipment: 'none',
  });

  assert.strictEqual(result.totalHours, 2);
  assert.strictEqual(result.peakHours, 0);
  assert.strictEqual(result.offPeakHours, 2);
  assert.strictEqual(result.total, 2);
});

test('typical peak member booking with projector', () => {
  const result = calculateBookingCost({
    hourlyRate: 1000,
    startTime: '10:00',
    endTime: '12:00',
    memberType: 'member',
    equipment: 'projector',
  });

  assert.strictEqual(result.totalHours, 2);
  assert.strictEqual(result.peakHours, 2);
  assert.strictEqual(result.discountPercent, 20);
  assert.strictEqual(result.equipmentFee, 1000);
  assert.strictEqual(result.total, 3400);
});

test('boundary minimum duration of exactly 1 hour', () => {
  const result = calculateBookingCost({
    hourlyRate: 1,
    startTime: '07:00',
    endTime: '08:00',
    memberType: 'guest',
    equipment: 'none',
  });

  assert.strictEqual(result.totalHours, 1);
  assert.strictEqual(result.total, 1);
});

test('boundary peak start at 09:00 and end at 18:00', () => {
  const result = calculateBookingCost({
    hourlyRate: 1,
    startTime: '09:00',
    endTime: '18:00',
    memberType: 'guest',
    equipment: 'none',
  });

  assert.strictEqual(result.totalHours, 9);
  assert.strictEqual(result.peakHours, 9);
  assert.strictEqual(result.total, 13.5);
});

test('resident discount category (-40%)', () => {
  const result = calculateBookingCost({
    hourlyRate: 1000,
    startTime: '07:00',
    endTime: '09:00',
    memberType: 'resident',
    equipment: 'none',
  });

  assert.strictEqual(result.discountPercent, 40);
  assert.strictEqual(result.total, 1200);
});

test('booking under 1 hour throws an error', () => {
  assert.throws(
    () =>
      calculateBookingCost({
        hourlyRate: 1000,
        startTime: '09:00',
        endTime: '09:45',
        memberType: 'guest',
        equipment: 'none',
      }),
    /Minimum booking duration is 1 hour/
  );
});