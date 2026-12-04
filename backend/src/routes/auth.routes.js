import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { auth } from '../middleware/auth.js';
import { limiteConnexion, limiteInscription } from '../middleware/rateLimit.js';
import { registerSchema, loginSchema } from '../schemas/auth.schema.js';
import { register, login, me, logout } from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', limiteInscription, validate(registerSchema), register);
router.post('/login', limiteConnexion, validate(loginSchema), login);
router.get('/me', auth, me);
router.post('/logout', auth, logout);

export default router;
