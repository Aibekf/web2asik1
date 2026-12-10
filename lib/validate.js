const VALID_MEMBER_TYPES = ['guest', 'member', 'resident'];
const VALID_EQUIPMENT = ['none', 'projector'];
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function toMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function validateBookingInput(raw = {}) {
  const errors = {};

  const hourlyRateRaw = raw.hourlyRate === undefined ? '' : String(raw.hourlyRate).trim();
  const startTimeRaw = raw.startTime === undefined ? '' : String(raw.startTime).trim();
  const endTimeRaw = raw.endTime === undefined ? '' : String(raw.endTime).trim();
  const memberTypeRaw = raw.memberType === undefined ? '' : String(raw.memberType).trim();
  const equipmentRaw = raw.equipment === undefined ? 'none' : String(raw.equipment).trim();

  let hourlyRate = null;
  if (!isNonEmptyString(hourlyRateRaw)) {
    errors.hourlyRate = 'Hourly rate is required';
  } else {
    const parsedRate = Number(hourlyRateRaw);
    if (!Number.isFinite(parsedRate) || parsedRate < 100 || parsedRate > 1000000) {
      errors.hourlyRate = 'Hourly rate must be between 100 and 1000000 KZT';
    } else {
      hourlyRate = parsedRate;
    }
  }

  let startMinutes = null;
  if (!isNonEmptyString(startTimeRaw)) {
    errors.startTime = 'Start time is required';
  } else if (!TIME_PATTERN.test(startTimeRaw)) {
    errors.startTime = 'Start time must be in HH:MM format';
  } else {
    startMinutes = toMinutes(startTimeRaw);
  }

  let endMinutes = null;
  if (!isNonEmptyString(endTimeRaw)) {
    errors.endTime = 'End time is required';
  } else if (!TIME_PATTERN.test(endTimeRaw)) {
    errors.endTime = 'End time must be in HH:MM format';
  } else {
    endMinutes = toMinutes(endTimeRaw);
  }

  if (startMinutes !== null && endMinutes !== null) {
    if (endMinutes <= startMinutes) {
      errors.endTime = 'End time must be after start time';
    } else if (endMinutes - startMinutes < 60) {
      errors.endTime = 'Booking duration must be at least 1 hour';
    }
  }

  let memberType = null;
  if (!isNonEmptyString(memberTypeRaw)) {
    errors.memberType = 'Member type is required';
  } else if (!VALID_MEMBER_TYPES.includes(memberTypeRaw)) {
    errors.memberType = 'Member type must be guest, member, or resident';
  } else {
    memberType = memberTypeRaw;
  }

  let equipment = null;
  if (!VALID_EQUIPMENT.includes(equipmentRaw)) {
    errors.equipment = 'Equipment must be none or projector';
  } else {
    equipment = equipmentRaw;
  }

  const values = {
    hourlyRate: hourlyRateRaw,
    startTime: startTimeRaw,
    endTime: endTimeRaw,
    memberType: memberTypeRaw,
    equipment: equipmentRaw
  };

  if (Object.keys(errors).length > 0) {
    return { ok: false, values, errors };
  }

  return {
    ok: true,
    values: {
      hourlyRate,
      startTime: startTimeRaw,
      endTime: endTimeRaw,
      memberType,
      equipment
    },
    errors: {}
  };
}