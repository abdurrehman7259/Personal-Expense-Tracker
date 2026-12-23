import { validateExpense } from '../validators/expenseValidator.js';

const NOT_FOUND = { message: 'Expense not found' };

// Ids are whole numbers. Anything else cannot match a record.
function parseId(value) {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) ? id : null;
}

function sendInvalid(res, errors) {
  res.status(400).json({ message: Object.values(errors).join('. '), errors });
}

export function createExpenseController(model) {
  return {
    async list(req, res, next) {
      try {
        res.status(200).json(await model.findAll());
      } catch (error) {
        next(error);
      }
    },

    async getOne(req, res, next) {
      try {
        const id = parseId(req.params.id);
        const expense = id === null ? null : await model.findById(id);
        if (!expense) return res.status(404).json(NOT_FOUND);
        res.status(200).json(expense);
      } catch (error) {
        next(error);
      }
    },

    async create(req, res, next) {
      try {
        const { errors, values } = validateExpense(req.body);
        if (Object.keys(errors).length) return sendInvalid(res, errors);
        res.status(201).json(await model.create(values));
      } catch (error) {
        next(error);
      }
    },

    // PUT needs every field. PATCH accepts only the fields being changed.
    async update(req, res, next) {
      try {
        const id = parseId(req.params.id);
        if (id === null) return res.status(404).json(NOT_FOUND);

        const { errors, values } = validateExpense(req.body, { partial: req.method === 'PATCH' });
        if (Object.keys(errors).length) return sendInvalid(res, errors);

        const expense = await model.update(id, values);
        if (!expense) return res.status(404).json(NOT_FOUND);
        res.status(200).json(expense);
      } catch (error) {
        next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const id = parseId(req.params.id);
        const expense = id === null ? null : await model.remove(id);
        if (!expense) return res.status(404).json(NOT_FOUND);
        res.status(200).json({ message: 'Expense deleted', expense });
      } catch (error) {
        next(error);
      }
    },
  };
}
