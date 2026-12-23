import { Router, json } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createExpenseRoutes } from './routes/expenseRoutes.js';
import { generalLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const allowedOrigins = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/$/, ''))
    .filter(Boolean);

// The model is passed in, so tests can run without a real database.
export function createApp(expenseModel) {
  const app = Router();

  app.use(helmet());
  app.use(cors({ origin: allowedOrigins(), methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }));
  app.use(generalLimiter());
  app.use(json({ limit: '10kb' }));

  app.get('/', (req, res) => {
    res.json({ message: 'Personal Expense Tracker API is running', expenses: '/api/expenses' });
  });
  app.use('/api/expenses', createExpenseRoutes(expenseModel));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
