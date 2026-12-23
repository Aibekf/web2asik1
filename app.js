import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logger } from './middlewares/logger.js';
import { notFound } from './middlewares/not-found.js';
import { errorHandler } from './middlewares/error-handler.js';
import pagesRouter from './routes/pages.routes.js';
import itemsRouter from './routes/items.routes.js';
import apiRouter from './routes/api.routes.js';
import calculatorRouter from './routes/calculator.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(logger);

app.use('/', pagesRouter);
app.use('/calculator', calculatorRouter);
app.use('/items', itemsRouter);
app.use('/api', apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;