export function validate(schema) {
  return (req, res, next) => {
    const errors = {};
    const body = req.body || {};

    for (const [field, rules] of Object.entries(schema)) {
      const raw = body[field];
      const isEmpty = raw === undefined || raw === null || String(raw).trim() === '';

      if (rules.required && isEmpty) {
        errors[field] = `${field} is required`;
        continue;
      }
      if (isEmpty) continue;

      if (rules.type === 'string') {
        const val = String(raw).trim();
        if (rules.min && val.length < rules.min) errors[field] = `min length is ${rules.min}`;
        if (rules.max && val.length > rules.max) errors[field] = `max length is ${rules.max}`;
      } else if (rules.type === 'integer') {
        const num = Number(raw);
        if (!Number.isInteger(num)) {
          errors[field] = 'must be an integer';
        } else {
          if (rules.min !== undefined && num < rules.min) errors[field] = `min is ${rules.min}`;
          if (rules.max !== undefined && num > rules.max) errors[field] = `max is ${rules.max}`;
        }
      } else if (rules.type === 'number') {
        const num = Number(raw);
        if (Number.isNaN(num)) {
          errors[field] = 'must be a number';
        } else {
          if (rules.min !== undefined && num < rules.min) errors[field] = `min is ${rules.min}`;
          if (rules.max !== undefined && num > rules.max) errors[field] = `max is ${rules.max}`;
        }
      } else if (rules.type === 'date') {
        if (Number.isNaN(Date.parse(String(raw)))) errors[field] = 'must be a valid date';
      } else if (rules.type === 'enum') {
        if (!rules.values.includes(String(raw))) {
          errors[field] = `must be one of: ${rules.values.join(', ')}`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Validation failed');
      err.status = 400;
      err.errors = errors;
      return next(err);
    }

    next();
  };
}