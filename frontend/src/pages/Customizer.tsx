import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { MouseEvent } from 'react';
import { 
  ArrowLeft, ShoppingBag, Upload, CheckCircle, 
  RotateCcw, Maximize2, Palette, Image as ImageIcon,
  Plus, Minus, ShirtIcon
} from 'lucide-react';
import { useCart } from '../context/CartContext';

// --- CONFIGURACIÓN ---
const DESIGN_BANK = [
  { id: 'd1', name: 'Cyber Skull', url: 'https://cdn-icons-png.flaticon.com/512/6298/6298380.png' },
  { id: 'd2', name: 'Retro Sun', url: 'https://cdn-icons-png.flaticon.com/512/2544/2544133.png' },
  { id: 'd3', name: 'Minimal Leaf', url: 'https://cdn-icons-png.flaticon.com/512/2764/2764434.png' },
  { id: 'd4', name: 'Space Cat', url: 'https://cdn-icons-png.flaticon.com/512/3295/3295484.png' },
];

const MODELS = [
  { id: 'short', label: 'Manga Corta', img: '/white-shirt.png' },
  { id: 'long', label: 'Manga Larga', img: '/white-long.png' }, // Asegúrate de tener estas imágenes
  { id: 'crop', label: 'Crop Top', img: '/white-crop.png' },
];

const SIZES = ['S', 'M', 'L', 'XL'];

const COLORS = [
  { name: 'white', hex: '#FFFFFF', label: 'Blanco' },
  { name: 'black', hex: '#1A1A1A', label: 'Negro' },
  { name: 'navy', hex: '#1B2E4B', label: 'Azul' },
  { name: 'crimson', hex: '#8B0000', label: 'Rojo' },
];

export default function Customizer() {
  const { addToCart } = useCart();
  
  // ESTADOS
  const [shirtModel, setShirtModel] = useState('short');
  const [shirtColor, setShirtColor] = useState('white');
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [logo, setLogo] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<'model' | 'colors' | 'gallery' | 'upload'>('model');

  // 3D Tilt Effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const mouseXSpring = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(mouseY, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const tiltY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    mouseX.set(mx / rect.width - 0.5);
    mouseY.set(my / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setLogo(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddToCart = () => {
    if (!logo) return alert("Selecciona un diseño");
    
    addToCart({
        id: Date.now().toString(),
        shirtColor,
        logo,
        price: 29.99,
        quantity: quantity,
        size,
        model: shirtModel
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  // Obtener la imagen base según el modelo
  const currentModelImg = MODELS.find(m => m.id === shirtModel)?.img || '/white-shirt.png';

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans text-slate-900">
      {/* NAVBAR */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold uppercase text-[10px] tracking-widest">
            <ArrowLeft size={16} /> Volver
          </Link>
          <div className="bg-slate-900 text-white px-4 py-1 rounded-full text-[10px] font-black tracking-[0.2em]">
            ATELIER STUDIO PRO
          </div>
          <div className="flex items-center gap-2 text-blue-600 font-bold cursor-pointer" onClick={() => {}}>
            {/* The navbar will also handle global cart visibility */}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* IZQUIERDA: VISUALIZADOR 3D */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div 
            className="relative bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden h-[500px] lg:h-[700px] flex justify-center items-center cursor-pointer"
            style={{ perspective: '1200px' }}
          >
            
            <div className="absolute top-6 right-6 flex flex-col gap-2 z-10">
              <button onClick={() => setRotation(prev => prev - 45)} className="p-3 bg-white shadow-md rounded-full hover:bg-slate-50 transition-all text-slate-400"><RotateCcw size={20}/></button>
            </div>

            <motion.div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{ rotateX, rotateY: tiltY, transformStyle: "preserve-3d" }}
              className="w-full h-full flex justify-center items-center absolute inset-0"
            >
              <motion.div 
                animate={{ rotateY: rotation }}
                transition={{ type: "spring", stiffness: 60 }}
                className="relative w-full max-w-md flex justify-center items-center"
                style={{ transformStyle: "preserve-3d" }}
              >
                <img 
                  src={currentModelImg} 
                  alt="Base"
                  className="w-full h-auto object-contain transition-all duration-700 drop-shadow-2xl"
                  style={{ 
                    filter: shirtColor === 'white' ? 'none' : 
                            shirtColor === 'black' ? 'brightness(0.2)' : 
                            shirtColor === 'navy' ? 'hue-rotate(200deg) brightness(0.4)' : 
                            'hue-rotate(340deg) brightness(0.5)',
                    transform: "translateZ(40px)"
                  }}
                />
                
                {logo && (
                  <motion.div 
                    className="absolute top-[28%] w-[32%] aspect-square flex justify-center items-center pointer-events-none"
                    style={{ transform: "translateZ(80px)" }}
                  >
                    <img src={logo} className="max-w-full max-h-full object-contain drop-shadow-2xl" />
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rotación 3D</span>
            <input 
              type="range" min="-180" max="180" value={rotation} 
              onChange={(e) => setRotation(parseInt(e.target.value))}
              className="flex-grow accent-blue-600"
            />
          </div>
        </div>

        {/* DERECHA: CONTROLES */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-white flex flex-col h-full">
            
            <div className="mb-6">
              <h1 className="text-3xl font-black tracking-tighter uppercase mb-1 text-slate-800">Editor Maestro</h1>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Configuración Técnica</p>
            </div>

            {/* TABS NAVEGACIÓN */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-6 overflow-x-auto">
              {[
                {id: 'model', icon: <ShirtIcon size={14}/>, label: 'Modelo'},
                {id: 'colors', icon: <Palette size={14}/>, label: 'Color'},
                {id: 'gallery', icon: <ImageIcon size={14}/>, label: 'Arte'},
              ].map((tab) => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-grow min-h-[250px]">
              <AnimatePresence mode="wait">
                {activeTab === 'model' && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="grid grid-cols-1 gap-3">
                    {MODELS.map((m) => (
                      <button 
                        key={m.id}
                        onClick={() => setShirtModel(m.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between ${shirtModel === m.id ? 'border-blue-600 bg-blue-50' : 'border-slate-50 hover:border-slate-200'}`}
                      >
                        <span className="font-bold text-sm uppercase">{m.label}</span>
                        <div className={`w-4 h-4 rounded-full border-2 ${shirtModel === m.id ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`} />
                      </button>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'colors' && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="grid grid-cols-4 gap-4">
                    {COLORS.map((c) => (
                      <button key={c.name} onClick={() => setShirtColor(c.name)} className="flex flex-col items-center gap-2">
                        <div className={`w-12 h-12 rounded-full border-4 ${shirtColor === c.name ? 'border-blue-600 scale-110 shadow-lg' : 'border-white shadow-sm'}`} style={{ backgroundColor: c.hex }} />
                        <span className="text-[9px] font-bold uppercase text-slate-400">{c.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'gallery' && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="grid grid-cols-3 gap-3">
                    <label className="bg-blue-600 text-white p-4 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-blue-700 transition-all">
                      <Upload size={20} />
                      <span className="text-[8px] font-bold mt-2 uppercase">Subir</span>
                      <input type="file" className="hidden" accept="image/png" onChange={handleLogoUpload} />
                    </label>
                    {DESIGN_BANK.map((design) => (
                      <button key={design.id} onClick={() => setLogo(design.url)} className="bg-slate-50 p-4 rounded-xl hover:bg-blue-50 border border-slate-100 flex items-center justify-center">
                        <img src={design.url} className="w-10 h-10 object-contain" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* SELECCIÓN DE TALLA Y CANTIDAD */}
            <div className="grid grid-cols-2 gap-4 py-6 border-t border-slate-50">
              <div>
                <p className="text-[10px] font-black text-slate-300 uppercase mb-3 tracking-widest">Talla</p>
                <div className="flex gap-2">
                  {SIZES.map(s => (
                    <button 
                      key={s} 
                      onClick={() => setSize(s)}
                      className={`w-10 h-10 rounded-lg font-bold text-xs transition-all ${size === s ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-300 uppercase mb-3 tracking-widest">Cantidad</p>
                <div className="flex items-center gap-4 bg-slate-100 rounded-lg p-1 w-fit">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-white rounded-md transition-all"><Minus size={14}/></button>
                  <span className="font-black text-sm w-4 text-center">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:bg-white rounded-md transition-all"><Plus size={14}/></button>
                </div>
              </div>
            </div>

            {/* TOTAL Y COMPRA */}
            <div className="pt-6 border-t border-slate-50 mt-auto">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-300 uppercase mb-1 tracking-widest">Total Estimado</p>
                  <p className="text-4xl font-black text-slate-900 leading-none">${(29.99 * quantity).toFixed(2)}</p>
                </div>
              </div>

              <button 
                onClick={handleAddToCart}
                disabled={!logo}
                className={`w-full py-5 rounded-2xl font-black text-xs tracking-[0.2em] transition-all shadow-xl flex items-center justify-center gap-3 ${
                  isAdded ? 'bg-green-500 text-white scale-95' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 disabled:bg-slate-100 disabled:text-slate-300'
                }`}
              >
                {isAdded ? <><CheckCircle size={18}/> PRODUCTO AGREGADO</> : "AÑADIR A LA BOLSA"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}