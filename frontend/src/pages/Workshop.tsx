import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ruler, Info, Box, Settings } from 'lucide-react';

const MACHINES = [
  { 
    id: 1, 
    name: "Recta Industrial", 
    img: "/overlock_png.png",
    x: 1, y: 0.5, 
    desc: "Costura recta de alta velocidad para ensamble principal." 
  },
  { 
    id: 2, 
    name: "Overlock 5 Hilos", 
    img: "https://m.media-amazon.com/images/I/71YjFk8P7XL._AC_SL1500_.jpg", // Sustituir por PNG real
    x: 3, y: 0.5, 
    desc: "Rematado y corte de bordes para acabados limpios." 
  },
  { 
    id: 3, 
    name: "Collaretera", 
    img: "https://maquinasdecoserperu.com/wp-content/uploads/2021/04/Siruba-F007K.png",
    x: 5, y: 0.5, 
    desc: "Especial para cuellos, mangas y dobladillos elásticos." 
  },
  { 
    id: 4, 
    name: "Bordadora Profesional", 
    img: "https://www.brother.com.mx/-/media/brother/product-images/home-sewing-embroidery/embroidery/pr680w/pr680w_front.png",
    x: 7.5, y: 2, 
    desc: "Personalización con logos y diseños bordados multihilo." 
  },
];

export default function Workshop() {
  const [selected, setSelected] = useState<typeof MACHINES[0] | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 font-body pt-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* ENCABEZADO */}
        <div className="mb-10 flex flex-col md:flex-row justify-between items-end border-b border-slate-200 pb-8">
          <div>
            <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Plano de Producción</h1>
            <p className="text-slate-500 font-medium uppercase text-xs tracking-widest mt-2 flex items-center gap-2">
              <Ruler size={14} /> Distribución Técnica: Area Total 36m² (4m x 9m)
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mt-4 md:mt-0">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Máquina Seleccionada</p>
             <p className="text-sm font-bold text-blue-600">{selected ? selected.name : "Selecciona una máquina en el mapa"}</p>
          </div>
        </div>

        {/* CONTENEDOR DEL MAPA 3D */}
        <div className="relative w-full h-[650px] bg-white rounded-[3rem] shadow-inner border border-slate-200 overflow-hidden flex items-center justify-center p-10">
          
          {/* GRILLA DE FONDO (PISO) */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>

          {/* ESCENA ISOMÉTRICA */}
          <div className="relative perspective-2000">
            <motion.div 
              initial={{ rotateX: 55, rotateZ: -45, scale: 0.9 }}
              animate={{ rotateX: 55, rotateZ: -45, scale: 1 }}
              className="relative bg-slate-100 border-[10px] border-slate-200 shadow-2xl preserve-3d"
              style={{ width: '810px', height: '360px' }} // Proporción 9m x 4m (Escala 1m = 90px)
            >
              {/* Líneas de Guía de Metros */}
              <div className="absolute inset-0 grid grid-cols-9 grid-rows-4">
                {[...Array(36)].map((_, i) => (
                  <div key={i} className="border-[0.5px] border-slate-300/50"></div>
                ))}
              </div>

              {/* RENDERIZADO DE MÁQUINAS REALES */}
              {MACHINES.map((m) => (
                <motion.div
                  key={m.id}
                  className="absolute cursor-pointer z-10"
                  style={{ 
                    left: `${m.x * 90}px`, 
                    top: `${m.y * 90}px`,
                    width: '100px',
                    height: '100px'
                  }}
                  onClick={() => setSelected(m)}
                  whileHover={{ scale: 1.1 }}
                >
                  {/* Sombra de la máquina en el suelo */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-8 bg-black/10 blur-md rounded-full"></div>

                  {/* IMAGEN DE LA MÁQUINA (Corregimos el ángulo para que se vea de pie) */}
                  <div 
                    className="relative w-full h-full flex items-end justify-center"
                    style={{ transform: 'rotateZ(45deg) rotateX(-55deg) translateY(-20px)' }}
                  >
                    <img 
                      src={m.img} 
                      alt={m.name} 
                      className={`w-full h-auto object-contain transition-all drop-shadow-xl ${selected?.id === m.id ? 'brightness-110 scale-110' : 'brightness-90'}`}
                    />
                    
                    {/* Indicador de Selección */}
                    {selected?.id === m.id && (
                      <motion.div 
                        layoutId="active"
                        className="absolute -bottom-4 w-2 h-2 bg-blue-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.8)]"
                      />
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Etiquetas de Medida en el Piso */}
              <div className="absolute -left-16 top-1/2 -translate-y-1/2 -rotate-90 text-slate-400 font-black text-xs tracking-widest">4 METROS</div>
              <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-slate-400 font-black text-xs tracking-widest">9 METROS</div>
            </motion.div>
          </div>
        </div>

        {/* INFO CARD INFERIOR */}
        <AnimatePresence>
          {selected && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="mt-10 bg-slate-900 rounded-[2rem] p-8 text-white flex flex-col md:flex-row items-center gap-8 shadow-2xl"
            >
              <div className="w-32 h-32 bg-white/10 rounded-2xl p-4 flex items-center justify-center">
                <img src={selected.img} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="flex-grow text-center md:text-left">
                <h3 className="text-2xl font-black uppercase tracking-tighter">{selected.name}</h3>
                <p className="text-slate-400 mt-2 max-w-xl">{selected.desc}</p>
              </div>
              <div className="flex gap-4">
                <div className="px-6 py-3 border border-slate-700 rounded-xl flex flex-col items-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Estado</span>
                  <span className="text-green-400 font-black uppercase text-sm">Operativa</span>
                </div>
                <div className="px-6 py-3 bg-blue-600 rounded-xl flex items-center justify-center font-bold">
                  Ver Ficha Técnica
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <footer className="py-20 text-center text-slate-300 text-xs font-bold uppercase tracking-[0.3em]">
        Workshop Visualization System v2.0
      </footer>
    </div>
  );
}