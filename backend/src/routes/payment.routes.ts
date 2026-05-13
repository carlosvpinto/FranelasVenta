// backend/src/routes/payment.routes.ts
import { Router } from 'express';
import { procesarPagoCheckout } from '../controllers/payment.controller.js'; // Importamos el controlador de pagos

const router = Router();

router.post('/procesar-checkout', procesarPagoCheckout);

export default router;