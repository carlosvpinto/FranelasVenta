import { ShoppingCart, User, Shirt, LayoutGrid } from 'lucide-react'; // Añadimos LayoutGrid
import { NavHashLink } from 'react-router-hash-link';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { cart, setIsCartOpen } = useCart();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="fixed top-0 w-full z-40 bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-100">
      <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto">
        
        {/* LOGO */}
        <NavHashLink 
          smooth 
          to="/#top" 
          className="flex items-center gap-2 text-xl font-extrabold tracking-tighter text-slate-900 uppercase font-headline"
        >
          <div className="bg-blue-600 p-1.5 rounded-lg text-white">
            <Shirt size={20} />
          </div>
          FRANELA ATELIER
        </NavHashLink>

        {/* MENÚ DE NAVEGACIÓN */}
        <div className="hidden md:flex items-center space-x-8 uppercase text-[11px] tracking-[0.2em] font-bold text-slate-500">
          <NavHashLink 
            smooth 
            to="/#top" 
            className="hover:text-blue-600 transition-colors border-b-2 border-transparent hover:border-blue-600 pb-1"
          >
            Inicio
          </NavHashLink>
          
          <NavHashLink 
            to="/customizer" 
            className="hover:text-blue-600 transition-colors border-b-2 border-transparent hover:border-blue-600 pb-1"
          >
            Personalizador
          </NavHashLink>

          <NavHashLink 
            smooth 
            to="/#collections" 
            className="hover:text-blue-600 transition-colors border-b-2 border-transparent hover:border-blue-600 pb-1"
          >
            Colecciones
          </NavHashLink>

          {/* NUEVA PÁGINA: EL TALLER 3D */}
          <NavHashLink 
            to="/workshop" 
            className="hover:text-blue-600 transition-colors border-b-2 border-transparent hover:border-blue-600 pb-1 flex items-center gap-1.5"
          >
            <LayoutGrid size={14} className="mb-0.5" />
            Taller
          </NavHashLink>
        </div>

        {/* ICONOS DE ACCIÓN */}
        <div className="flex items-center space-x-5">
          <button 
            onClick={() => setIsCartOpen(true)}
            className="text-slate-600 hover:text-blue-600 transition-all active:scale-90 relative group"
          >
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold group-hover:scale-110 transition-transform">
                {cartCount}
              </span>
            )}
          </button>
          
          <button className="text-slate-600 hover:text-blue-600 transition-all active:scale-90">
            <User size={22} />
          </button>
        </div>
      </div>
    </nav>
  );
}