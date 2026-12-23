import { Router } from 'express';
import * as controller from '../controllers/items.controller.js';
import { validate } from '../middlewares/validate.js';
import { loadItem } from '../middlewares/load-item.js';
import { itemSchema } from '../schemas/item.schema.js';

const router = Router();

router.get('/', controller.listPage);
router.get('/new', controller.newFormPage);
router.post('/', validate(itemSchema), controller.createItem);

router.get('/:id', loadItem, controller.showPage);
router.get('/:id/edit', loadItem, controller.editFormPage);
router.post('/:id', loadItem, validate(itemSchema), controller.updateItem);
router.post('/:id/delete', loadItem, controller.deleteItem);

export default router;