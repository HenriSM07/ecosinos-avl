import { Router } from 'express';
import { createUser, deleteUser, getAllUsers, getUserById, login, updateUser } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, authorize('COLETOR', 'ADMIN'), getAllUsers);
router.get('/:id', authenticate, getUserById);
router.post('/', createUser);
router.post('/login', login);
router.put('/:id', authenticate, authorize('ADMIN'), updateUser);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteUser);

export default router;