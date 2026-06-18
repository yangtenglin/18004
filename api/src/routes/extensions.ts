import { Router } from 'express';
import { getWeatherForecast, simulateProfit } from '../services/ExtensionService.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

router.get('/weather/:date', async (req, res, next) => {
  try {
    const forecast = await getWeatherForecast(req.params.date);
    res.json(forecast);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/simulation/profit',
  validateBody({
    scheduleId: 'string'
  }),
  async (req, res, next) => {
    try {
      const result = await simulateProfit(req.body.scheduleId, req.body.menuItems || []);
      if (!result) {
        res.status(404).json({ error: 'Schedule not found' });
        return;
      }
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
