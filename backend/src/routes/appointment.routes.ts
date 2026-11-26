import { Router } from 'express';
import { createAppointment, getAllAppointments, updateAppointmentStatus } from '../controllers/appointment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('FORNECEDOR', 'ADMIN'),
  createAppointment
);

router.get(
  '/',
  authenticate,
  getAllAppointments
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('COLETOR', 'ADMIN'),
  updateAppointmentStatus
);

export default router;