import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import paymentRoutes from './routes/payment.routes.js';
import { fileURLToPath } from 'url'; // <--- Necesario para __dirname

// --- CONFIGURACIÓN PARA ES MODULES ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// -------------------------------------

const app = express();
const PORT = 5000;

app.use(cors());
//app.use(express.json());
// 🔥 AQUÍ ESTÁ LA MAGIA: Aumentamos el límite a 50 Megabytes
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Agregas la ruta de pagos
app.use('/api/pagos', paymentRoutes); 

// Servir la carpeta de subidas de forma estática
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send('API de Tienda de Franelas funcionando perfectamente 🚀');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});