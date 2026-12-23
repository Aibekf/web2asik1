import { Router } from 'express';
import * as itemsController from '../controllers/items.controller.js';
import * as calcController from '../controllers/calculator.controller.js';
import { loadItem } from '../middlewares/load-item.js';

const router = Router();

router.get('/items', itemsController.apiList);
router.get('/items/:id', loadItem, itemsController.apiShow);
router.get('/calculate', calcController.apiCalculate);

export default router;