import { ArrowUpRight, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const collections = [
  {
    id: 1,
    name: "Edición Urbana '24",
    tag: "Más Vendido",
    price: "29.99",
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800&auto=format&fit=crop",
    color: "Blanco Off-White"
  },
  {
    id: 2,
    name: "Minimalist Atelier",
    tag: "Premium",
    price: "34.99",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
    color: "Negro Obsidiana"
  },
  {
    id: 3,
    name: "Cyber Punk Series",
    tag: "Limitado",
    price: "32.00",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop",
    color: "Gris Carbón"
  },
  {
    id: 4,
    name: "Retro Soul",
    tag: "Nuevo",
    price: "28.50",
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop",
    color: "Crema Vintage"
  }
];

export default function Collections() {
  return (
    <section id="collections" className="py-24 bg-slate-50 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Encabezado de Sección */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-2xl">
            <span className="text-blue-600 font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
              Catálogo Curado
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight uppercase tracking-tighter">
              Colecciones que <br /> 
              <span className="text-slate-400">definen tu identidad.</span>
            </h2>
          </div>
          <Link 
            to="/customizer" 
            className="flex items-center gap-2 font-bold text-slate-900 hover:text-blue-600 transition-colors group uppercase text-sm tracking-widest"
          >
            Ver todas las piezas 
            <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={20} />
          </Link>
        </div>

        {/* Grid de Productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {collections.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group"
            >
              <div className="relative aspect-[3/4] bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 mb-6">
                {/* Imagen del Producto */}
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Badge de Etiqueta */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full shadow-sm">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-900 flex items-center gap-1">
                    <Star size={10} className="fill-blue-600 text-blue-600" /> {item.tag}
                  </span>
                </div>

                {/* Overlay de Acción Rápida */}
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <Link 
                    to="/customizer"
                    className="bg-white text-slate-900 p-3 rounded-full hover:bg-blue-600 hover:text-white transition-colors shadow-xl"
                    title="Personalizar este diseño"
                  >
                    <ArrowUpRight size={22} />
                  </Link>
                  <button 
                    className="bg-white text-slate-900 p-3 rounded-full hover:bg-blue-600 hover:text-white transition-colors shadow-xl"
                    title="Agregar al carrito"
                  >
                    <ShoppingCart size={22} />
                  </button>
                </div>
              </div>

              {/* Info del Producto */}
              <div className="space-y-1 px-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900 uppercase tracking-tight text-lg">
                    {item.name}
                  </h3>
                  <span className="font-black text-blue-600">${item.price}</span>
                </div>
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest">
                  {item.color}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Banner Inferior */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-20 p-12 bg-slate-900 rounded-[2rem] text-center relative overflow-hidden"
        >
          <div className="relative z-10">
            <h3 className="text-2xl md:text-3xl font-black text-white mb-4 uppercase tracking-tighter">
              ¿Tienes un diseño propio en mente?
            </h3>
            <p className="text-slate-400 mb-8 max-w-lg mx-auto font-medium">
              Sube tu arte original y nosotros nos encargamos de que luzca perfecto en una franela premium.
            </p>
            <Link 
              to="/customizer" 
              className="inline-block bg-blue-600 text-white px-10 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-900/20"
            >
              Crear Diseño Único
            </Link>
          </div>
          {/* Decoración de fondo */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full"></div>
        </motion.div>

      </div>
    </section>
  );
}