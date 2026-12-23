import 'dotenv/config';
import express from 'express';
import { createApp } from './src/app.js';
import * as expenseModel from './src/models/expenseModel.js';

const app = express();
app.set('trust proxy', 1); // the host sits behind one proxy; needed for real client IPs
app.disable('x-powered-by');
app.use(createApp(expenseModel));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));

export default app;
