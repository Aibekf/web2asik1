const PEAK_START_MINUTES = 9 * 60;
const PEAK_END_MINUTES = 18 * 60;
const PEAK_MULTIPLIER = 1.2;
const MIN_BOOKING_HOURS = 1;
const PROJECTOR_FEE = 1000;

const MEMBER_DISCOUNTS = {
  guest: 0,
  member: 0.2,
  resident: 0.4
};

function parseTimeToMinutes(timeStr) {
  const [hoursStr, minutesStr] = String(timeStr).split(':');
  return Number(hoursStr) * 60 + Number(minutesStr);
}

function calculatePeakMinutes(startMin, endMin) {
  const overlapStart = Math.max(startMin, PEAK_START_MINUTES);
  const overlapEnd = Math.min(endMin, PEAK_END_MINUTES);
  return Math.max(0, overlapEnd - overlapStart);
}

export function calculateBookingCost({ hourlyRate, startTime, endTime, memberType, equipment }) {
  const rate = Number(hourlyRate);
  const startMin = parseTimeToMinutes(startTime);
  const endMin = parseTimeToMinutes(endTime);
  const durationMinutes = endMin - startMin;
  const hours = durationMinutes / 60;

  if (hours < MIN_BOOKING_HOURS) {
    throw new Error('Minimum booking duration is 1 hour');
  }

  const peakMinutes = calculatePeakMinutes(startMin, endMin);
  const peakHours = peakMinutes / 60;
  const offPeakHours = hours - peakHours;

  const baseRoomCost = offPeakHours * rate + peakHours * rate * PEAK_MULTIPLIER;
  const equipmentCost = equipment === 'projector' ? PROJECTOR_FEE : 0;
  const subtotal = baseRoomCost + equipmentCost;

  const discountRate = MEMBER_DISCOUNTS[memberType] ?? 0;
  const discountAmount = subtotal * discountRate;
  const total = subtotal - discountAmount;

  return {
    hours: Number(hours.toFixed(2)),
    peakHours: Number(peakHours.toFixed(2)),
    offPeakHours: Number(offPeakHours.toFixed(2)),
    equipmentCost: Number(equipmentCost.toFixed(2)),
    discountRate,
    discounts: Number(discountAmount.toFixed(2)),
    total: Number(total.toFixed(2))
  };
}