import { Shirt } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { MouseEvent } from 'react';

export default function CustomizerTeaser() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs for a fluid 3D effect
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  // Map motion values to degrees (invert Y for natural tilt)
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section className="py-24 px-6">
      <div className="max-w-5xl mx-auto bg-surface-container-highest rounded-3xl p-8 md:p-16 flex flex-col md:flex-row gap-12 items-center relative overflow-hidden">
        <div className="flex-1 z-10">
          <h2 className="text-3xl md:text-5xl font-headline font-extrabold text-on-surface mb-6 tracking-tight">
            Your Canvas. <br/>Your Rules.
          </h2>
          <p className="text-on-surface-variant text-lg mb-8 leading-relaxed">
            Choose from 24 premium fabric weights, 5 tailored silhouettes, and an infinite palette of sustainable dyes.
          </p>
          
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full border-2 border-primary p-1">
                <div className="w-full h-full rounded-full bg-slate-900 shadow-inner"></div>
              </div>
              <span className="font-medium text-on-surface">Obsidian Black (Heavyweight 300GSM)</span>
            </div>
            
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 cursor-pointer hover:scale-110 transition-transform"></div>
              <div className="w-8 h-8 rounded-full bg-blue-600 border border-blue-700 cursor-pointer ring-2 ring-primary ring-offset-2 scale-110"></div>
              <div className="w-8 h-8 rounded-full bg-emerald-600 border border-emerald-700 cursor-pointer hover:scale-110 transition-transform"></div>
              <div className="w-8 h-8 rounded-full bg-amber-200 border border-amber-300 cursor-pointer hover:scale-110 transition-transform"></div>
            </div>
          </div>
          
          <button className="mt-10 bg-on-surface text-white px-10 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg">
            Launch Studio
          </button>
        </div>

        <div className="flex-1 relative" style={{ perspective: '1000px' }}>
          <motion.div 
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }}
            className="w-full aspect-square bg-white rounded-2xl shadow-2xl p-8 flex items-center justify-center relative group cursor-pointer"
          >
            <div 
              style={{ transform: 'translateZ(60px)' }} 
              className="relative z-10"
            >
              <Shirt className="text-slate-100 group-hover:text-slate-300 transition-colors duration-500 drop-shadow-2xl" size={160} />
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'translateZ(30px)' }}>
              <div className="w-64 h-64 border-2 border-dashed border-primary/40 rounded-full animate-[spin_10s_linear_infinite]"></div>
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'translateZ(10px)' }}>
              <div className="w-48 h-48 border border-primary/20 rounded-full animate-pulse"></div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
