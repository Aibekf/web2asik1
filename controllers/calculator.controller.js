import { calculateBookingCost } from '../lib/calculator.js';

export function calculatorPage(req, res) {
  const defaultInput = {
    hourlyRate: '5000',
    startTime: '08:00',
    endTime: '11:00',
    memberType: 'guest',
    equipment: 'none',
  };

  const hasQuery = Object.keys(req.query).length > 0;
  const input = {
    hourlyRate: req.query.hourlyRate ?? defaultInput.hourlyRate,
    startTime: req.query.startTime ?? defaultInput.startTime,
    endTime: req.query.endTime ?? defaultInput.endTime,
    memberType: req.query.memberType ?? defaultInput.memberType,
    equipment: req.query.equipment ?? defaultInput.equipment,
  };

  let result = null;
  let error = null;

  if (hasQuery) {
    try {
      result = calculateBookingCost(input);
    } catch (err) {
      error = err.message;
      res.status(400);
    }
  }

  return res.render('calculator', {
    title: 'Calculator',
    input,
    result,
    error,
  });
}

export const showCalculator = calculatorPage;

export function calculateBooking(req, res, next) {
  try {
    const source = req.method === 'POST' ? req.body : req.query;
    const input = {
      hourlyRate: source.hourlyRate,
      startTime: source.startTime,
      endTime: source.endTime,
      memberType: source.memberType || 'guest',
      equipment: source.equipment || 'none',
    };

    const result = calculateBookingCost(input);

    if (req.originalUrl.startsWith('/api/')) {
      return res.status(200).json({ input, result });
    }

    return res.render('calculator', {
      title: 'Calculator',
      input,
      result,
      error: null,
    });
  } catch (err) {
    err.status = 400;
    return next(err);
  }
}

export function apiCalculate(req, res, next) {
  try {
    const input = {
      hourlyRate: req.query.hourlyRate,
      startTime: req.query.startTime,
      endTime: req.query.endTime,
      memberType: req.query.memberType || 'guest',
      equipment: req.query.equipment || 'none',
    };

    const result = calculateBookingCost(input);
    return res.status(200).json({ input, result });
  } catch (err) {
    err.status = 400;
    return next(err);
  }
}