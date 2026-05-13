import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
// 1. Importamos useNavigate para poder cambiar de página
import { useNavigate } from 'react-router-dom'; 

export default function CartSidebar() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, total } = useCart();
  
  // 2. Inicializamos la función de navegación
  const navigate = useNavigate(); 

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // 3. Cerramos el sidebar
    setIsCartOpen(false); 
    
    // 4. Redirigimos al usuario a la página de pago
    navigate('/checkout'); 
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
          />
          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-black flex items-center gap-2">
                <ShoppingBag /> Mi Bolsa ({cart.reduce((acc, item) => acc + item.quantity, 0)})
              </h2>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <ShoppingBag size={48} className="mb-4 opacity-50" />
                  <p className="font-medium">Tu bolsa está vacía</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 bg-slate-50 p-4 rounded-2xl relative group">
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-red-500 hover:bg-white rounded-full transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                    >
                      <Trash2 size={16} />
                    </button>
                    
                    <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center relative overflow-hidden border border-slate-100 p-2">
                      <img src={item.logo} alt="Diseño" className="w-full h-full object-contain" />
                    </div>
                    
                    <div className="flex-1 pr-4">
                      <p className="font-bold text-sm uppercase line-clamp-1">Franela {item.model}</p>
                      <div className="flex gap-1.5 text-[10px] uppercase text-slate-500 mt-1 mb-2 font-bold tracking-widest flex-wrap">
                        <span>{item.shirtColor}</span>
                        <span>•</span>
                        <span>T: {item.size}</span>
                        <span>•</span>
                        <span>Cant: {item.quantity}</span>
                      </div>
                      <p className="font-black text-slate-900">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">Total Estimado</span>
                  <span className="text-3xl font-black">${total.toFixed(2)}</span>
                </div>
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg tracking-[0.2em] text-xs"
                >
                  FINALIZAR COMPRA <ArrowRight size={18} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}