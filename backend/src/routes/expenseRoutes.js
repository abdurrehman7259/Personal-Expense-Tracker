import { Router } from 'express';
import { createExpenseController } from '../controllers/expenseController.js';
import { writeLimiter } from '../middleware/rateLimiters.js';

export function createExpenseRoutes(model) {
  const router = Router();
  const controller = createExpenseController(model);
  const limitWrites = writeLimiter();

  router.get('/', controller.list);
  router.get('/:id', controller.getOne);
  router.post('/', limitWrites, controller.create);
  router.put('/:id', limitWrites, controller.update);
  router.patch('/:id', limitWrites, controller.update);
  router.delete('/:id', limitWrites, controller.remove);

  return router;
}
