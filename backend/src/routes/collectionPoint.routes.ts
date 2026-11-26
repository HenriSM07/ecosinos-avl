import { Router } from 'express';
import { createCollectionPoint, getAllCollectionPoints, getCollectionPointById, getCollectionPointsByUserId } from '../controllers/collectionPoint.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
router.post(
  '/',
  authenticate,
  authorize('FORNECEDOR', 'ADMIN'),
  createCollectionPoint
);

router.get(
  '/',
  authenticate,
  getAllCollectionPoints
);

router.get(
  '/:id',
  authenticate,
  authorize('FORNECEDOR', 'ADMIN'),
  getCollectionPointById
);

router.get(
  '/user/:userId',
  authenticate,
  getCollectionPointsByUserId
)

export default router;