import { Router } from 'express';
import { inventoryRepository } from '../repositories/index.js';
import { generateForecast } from '../services/InventoryService.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const items = await inventoryRepository.getAll();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get('/forecast', async (req, res, next) => {
  try {
    const weekStart = req.query.weekStart as string || new Date().toISOString().split('T')[0];
    const forecast = await generateForecast(weekStart);
    res.json(forecast);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', validateBody({}), async (req, res, next) => {
  try {
    const item = await inventoryRepository.update(req.params.id, req.body);
    if (!item) {
      res.status(404).json({ error: 'Inventory item not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

export default router;
