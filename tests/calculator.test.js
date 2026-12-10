import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBookingCost } from '../lib/calculator.js';

test('typical off-peak guest booking without equipment', () => {
  const res = calculateBookingCost({
    hourlyRate: 4000,
    startTime: '07:00',
    endTime: '09:00',
    memberType: 'guest',
    equipment: 'none'
  });

  assert.equal(res.hours, 2);
  assert.equal(res.peakHours, 0);
  assert.equal(res.discounts, 0);
  assert.equal(res.total, 8000);
});

test('typical peak member booking with projector', () => {
  const res = calculateBookingCost({
    hourlyRate: 5000,
    startTime: '10:00',
    endTime: '12:00',
    memberType: 'member',
    equipment: 'projector'
  });

  assert.equal(res.hours, 2);
  assert.equal(res.peakHours, 2);
  assert.equal(res.discounts, 2600);
  assert.equal(res.total, 10400);
});

test('boundary minimum duration of exactly 1 hour', () => {
  const res = calculateBookingCost({
    hourlyRate: 3000,
    startTime: '14:00',
    endTime: '15:00',
    memberType: 'guest',
    equipment: 'none'
  });

  assert.equal(res.hours, 1);
  assert.equal(res.peakHours, 1);
  assert.equal(res.total, 3600);
});

test('boundary peak start at 09:00 and end at 18:00', () => {
  const res = calculateBookingCost({
    hourlyRate: 2000,
    startTime: '08:00',
    endTime: '19:00',
    memberType: 'guest',
    equipment: 'none'
  });

  assert.equal(res.hours, 11);
  assert.equal(res.peakHours, 9);
  assert.equal(res.total, 25600);
});

test('resident discount category (-40%)', () => {
  const res = calculateBookingCost({
    hourlyRate: 5000,
    startTime: '19:00',
    endTime: '21:00',
    memberType: 'resident',
    equipment: 'none'
  });

  assert.equal(res.hours, 2);
  assert.equal(res.peakHours, 0);
  assert.equal(res.discounts, 4000);
  assert.equal(res.total, 6000);
});

test('booking under 1 hour throws an error', () => {
  assert.throws(() => {
    calculateBookingCost({
      hourlyRate: 5000,
      startTime: '10:00',
      endTime: '10:30',
      memberType: 'guest',
      equipment: 'none'
    });
  }, /Minimum booking duration is 1 hour/);
});