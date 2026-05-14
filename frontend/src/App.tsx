import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Collections from './components/Collections';
import CustomizerTeaser from './components/CustomizerTeaser';
import Footer from './components/Footer';
import Customizer from './pages/Customizer';
import Workshop from './pages/Workshop'; // Página del taller 3D
import { CartProvider } from './context/CartContext';
import CartSidebar from './components/CartSidebar';
import { Checkout } from './pages/Checkout';
import { AdminDashboard } from './pages/AdminDashboard';

// Agrupamos las secciones de la página de inicio (Landing Page)
const Home = () => (
  <div id="top">
    <Hero />
    <Features />
    <Collections />
    <CustomizerTeaser />
  </div>
);

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-surface">
          {/* El Navbar está fuera de Routes para que sea persistente */}
          <Navbar />
          
          <CartSidebar />

          {/* El Main contiene el sistema de rutas */}
          <main className="flex-grow pt-16">
            <Routes>
              {/* Ruta Principal: Landing Page */}
              <Route path="/" element={<Home />} />

              {/* Ruta: Herramienta de Personalización */}
              <Route path="/customizer" element={<Customizer />} />

              {/* Ruta: Visualización del Taller 3D (4x9m) */}
              <Route path="/workshop" element={<Workshop />} />
              {/* Ruta Privada: Panel de Control del Dueño */}
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </main>
          
          <Checkout />
          
          <Footer />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}