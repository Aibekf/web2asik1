const PEAK_START_MINUTES = 9 * 60;
const PEAK_END_MINUTES = 18 * 60;
const MIN_DURATION_MINUTES = 60;

const MEMBER_DISCOUNTS = {
  guest: 0,
  member: 0.2,
  resident: 0.4,
};

const EQUIPMENT_FEES = {
  none: 0,
  projector: 1000,
};

function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string' || !/^\d{2}:\d{2}$/.test(timeStr)) {
    throw new Error('Invalid time format');
  }
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error('Invalid time value');
  }
  return hours * 60 + minutes;
}

function getPeakOverlapHours(startMinutes, endMinutes) {
  const overlapStart = Math.max(startMinutes, PEAK_START_MINUTES);
  const overlapEnd = Math.min(endMinutes, PEAK_END_MINUTES);
  if (overlapEnd <= overlapStart) {
    return 0;
  }
  return (overlapEnd - overlapStart) / 60;
}

export function calculateBookingCost({
  hourlyRate,
  startTime,
  endTime,
  memberType = 'guest',
  equipment = 'none',
}) {
  const rate = Number(hourlyRate);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Hourly rate must be a positive number');
  }

  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);
  const durationMinutes = endMinutes - startMinutes;

  if (durationMinutes < MIN_DURATION_MINUTES) {
    throw new Error('Minimum booking duration is 1 hour');
  }

  const totalHours = durationMinutes / 60;
  const peakHours = getPeakOverlapHours(startMinutes, endMinutes);
  const offPeakHours = totalHours - peakHours;

  const peakMultiplier = 1.5;
  const subtotal = offPeakHours * rate + peakHours * rate * peakMultiplier;

  const discount = MEMBER_DISCOUNTS[memberType] ?? 0;
  const discountedRoomCost = subtotal * (1 - discount);

  const equipmentFee = EQUIPMENT_FEES[equipment] ?? 0;
  const total = Math.round((discountedRoomCost + equipmentFee) * 100) / 100;

  return {
    total,
    cost: total,
    amount: total,
    totalHours,
    peakHours,
    offPeakHours,
    discountPercent: discount * 100,
    equipmentFee,
  };
}

export const calculate = calculateBookingCost;