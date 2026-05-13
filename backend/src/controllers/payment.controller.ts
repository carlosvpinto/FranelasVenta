import { Request, Response } from 'express';
import { searchC2p } from '../services/searchC2p.js'; 
import admin from 'firebase-admin';
import nodemailer from 'nodemailer';
import fs from 'fs';

// ==========================================
// 1. INICIALIZAR FIREBASE Y CORREO
// ==========================================
if (!admin.apps.length) {
    const serviceAccount = JSON.parse(fs.readFileSync('./firebase-key.json', 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
}
const db = admin.firestore();

// Configuración de tu correo usando las variables de tu .env
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ==========================================
// 2. FUNCIÓN PRINCIPAL
// ==========================================
export const procesarPagoCheckout = async (req: Request, res: Response) => {
    const { envio, pago, productos } = req.body; 

    try {
        console.log("➡️ Conectando con Mercantil...");
        const response = await searchC2p(
            pago, 
            process.env.MERCHANTID as string,
            process.env.INTEGRATORID as string,
            process.env.TERMINALID as string,
            process.env.CLIENTID as string
        );
      
        if (response && (response.httpCode || response.error_list)) {
            res.status(400).json({ success: false, message: "No se pudo validar el pago. Verifica los datos." });
            return;
        } 
        
        if (response && response.transaction_list) {
            console.log("✅ PAGO VALIDADO. Guardando en base de datos...");

            // 1. GUARDAR EN FIREBASE
            const nuevoPedido = {
                cliente: envio,
                pagoInfo: pago,
                productos: productos || [], 
                reciboBanco: response.transaction_list[0], 
                estadoPedido: 'Pendiente de Envío',
                fechaCompra: admin.firestore.FieldValue.serverTimestamp()
            };
            
            const docRef = await db.collection('pedidos').add(nuevoPedido);
            const idPedido = docRef.id;
            console.log("✅ GUARDADO EN FIREBASE CON ID:", idPedido);

            // 2. ENVIAR CORREOS
            console.log("➡️ Enviando correos electrónicos...");
            
            // Plantilla para el Cliente (Se envía desde chatgptecarlosv hacia el correo del cliente)
            const mailCliente = {
                from: `"Atelier Studio - Franelas" <${process.env.EMAIL_USER}>`,
                to: envio.email,
                subject: `¡Recibo de tu compra exitosa! Pedido #${idPedido.slice(-6).toUpperCase()}`,
                html: `
                    <h2>¡Hola ${envio.nombre}!</h2>
                    <p>Hemos confirmado tu Pago Móvil y tu pedido ya está en preparación.</p>
                    <p><strong>Total pagado:</strong> ${pago.amount} Bs</p>
                    <p><strong>Referencia Mercantil:</strong> ${pago.refNumber}</p>
                    <p>Lo enviaremos pronto a la siguiente dirección: <b>${envio.direccion}</b></p>
                    <p>¡Gracias por confiar en nosotros!</p>
                `
            };

            // Plantilla para Ti (Se envía desde chatgptecarlosv hacia desoftsis)
            const mailDueño = {
                from: `"Sistema de Ventas" <${process.env.EMAIL_USER}>`,
                to: 'desoftsis@gmail.com', // Aquí recibes tus alertas
                subject: `💰 ¡NUEVA VENTA! - ${envio.nombre} pagó ${pago.amount} Bs`,
                html: `
                    <h2>¡Tienes una nueva orden!</h2>
                    <p><strong>Cliente:</strong> ${envio.nombre} (${envio.telefono})</p>
                    <p><strong>Email:</strong> ${envio.email}</p>
                    <p><strong>Dirección:</strong> ${envio.direccion}</p>
                    <h3>Productos:</h3>
                    <ul>
                        ${productos && productos.length > 0 
                            ? productos.map((p: any) => `<li>${p.quantity}x ${p.model} (${p.size})</li>`).join('') 
                            : '<li>Arte personalizado (Revisar BD)</li>'}
                    </ul>
                    <p><strong>ID Base de Datos:</strong> ${idPedido}</p>
                `
            };

            // Enviamos ambos correos al mismo tiempo
            await Promise.all([
                transporter.sendMail(mailCliente),
                transporter.sendMail(mailDueño)
            ]);

            console.log("✅ CORREOS ENVIADOS CON ÉXITO");

            res.json({ success: true, message: "¡Compra exitosa! Revisa tu correo electrónico para ver el recibo." });
        } else {
            res.status(500).json({ success: false, message: "El banco no respondió con una transacción válida." });
        }

    } catch(error: any) {
        console.error("❌ ERROR DEL SERVIDOR:", error.message || error);
        res.status(500).json({ success: false, message: "Error interno procesando la orden." });
    }
};