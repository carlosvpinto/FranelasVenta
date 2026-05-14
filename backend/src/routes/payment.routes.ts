import { Router } from 'express';
// Agregamos la nueva función "marcarPedidoEnviado" en la importación
import { procesarPagoCheckout, marcarPedidoEnviado } from '../controllers/payment.controller.js';

const router = Router();

router.post('/procesar-checkout', procesarPagoCheckout);

// 🔥 NUEVA RUTA PARA EL ADMIN 🔥
router.post('/marcar-enviado', marcarPedidoEnviado);

export default router;