export const itemSchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  status: { type: 'enum', required: true, values: ['active', 'draft', 'archived'] },
  priority: { type: 'integer', required: true, min: 1, max: 5 },
  notes: { type: 'string', required: false, max: 500 }
};