import { Router } from 'express';
import { getDashboardStats } from '../services/DashboardService.js';

const router = Router();

router.get('/stats', async (req, res, next) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

export default router;
