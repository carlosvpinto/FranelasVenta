import { Verified, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion'; // Ajustado a framer-motion o motion/react según tu instalación
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center px-6 md:px-12 overflow-hidden pt-20 bg-white">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Contenido de Texto */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="lg:col-span-5 z-10"
        >
          <span className="text-xs uppercase tracking-[0.2em] text-slate-400 font-bold mb-6 block">
            El Atelier Digital
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-[1.1] tracking-tighter mb-8 uppercase">
            Hilos de Autor, <br/>
            <span className="text-blue-600 italic font-medium">Diseño Digital.</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-md mb-10 leading-relaxed font-medium">
            Redefine tus prendas esenciales con franelas de ingeniería precisa. Tejidos sostenibles se unen a la sastrería de vanguardia.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Link to="/customizer" className="bg-blue-600 text-white px-10 py-5 rounded-xl font-bold text-lg shadow-lg hover:shadow-blue-200 transition-all active:scale-95 flex items-center gap-2">
              Empezar a Personalizar <ArrowRight size={20} />
            </Link>
            <button className="bg-slate-100 text-slate-900 px-10 py-5 rounded-xl font-semibold text-lg hover:bg-slate-200 transition-all active:scale-95">
              Ver Colecciones
            </button>
          </div>
        </motion.div>

        {/* Composición de Imágenes Asimétrica */}
        <div className="lg:col-span-7 relative flex justify-end">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 2 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative w-full max-w-2xl aspect-[4/5] bg-slate-100 rounded-2xl overflow-hidden shadow-2xl hover:rotate-0 transition-transform duration-700"
          >
            <img 
              alt="Modelo de franela premium" 
              className="w-full h-full object-cover" 
              src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1000&auto=format&fit=crop"
              referrerPolicy="no-referrer"
            />
            
            {/* Insignia de Cristal Flotante */}
            <div className="absolute bottom-8 -left-8 bg-white/90 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-white/20 max-w-[240px] hidden md:block">
              <div className="flex items-center gap-3 mb-2">
                <Verified className="text-blue-600" size={20} />
                <span className="font-bold text-slate-900 uppercase text-sm tracking-tight">Certificado Atelier</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight font-medium">
                Cada pieza es inspeccionada a mano para garantizar la precisión de la costura y la integridad del tejido.
              </p>
            </div>
          </motion.div>

          {/* Imagen Secundaria Solapada */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            className="absolute -bottom-12 -right-12 w-1/2 aspect-square bg-white rounded-2xl overflow-hidden shadow-xl border-[12px] border-white hidden xl:block"
          >
            <img 
              alt="Detalle del tejido" 
              className="w-full h-full object-cover" 
              src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1000&auto=format&fit=crop"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}