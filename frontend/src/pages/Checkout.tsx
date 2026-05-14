import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Copy, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const ESTADOS_VENEZUELA =[
  "Amazonas", "Anzoátegui", "Apure", "Aragua", "Barinas", "Bolívar", "Carabobo", "Cojedes",
  "Delta Amacuro", "Distrito Capital", "Falcón", "Guárico", "Lara", "Mérida", "Miranda",
  "Monagas", "Nueva Esparta", "Portuguesa", "Sucre", "Táchira", "Trujillo", "La Guaira",
  "Yaracuy", "Zulia"
];

// 🔥 NUEVAS FUNCIONES PARA FORMATEAR MONEDA
const formatVES = (monto: number | string) => {
  return new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(monto));
};

const formatUSD = (monto: number | string) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(monto));
};

export const Checkout = () => {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: 'exito' | 'error' } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [envio, setEnvio] = useState({ nombre: '', email: '', telefono: '', direccion: '', estado: '', ciudad: '' });
  const [pago, setPago] = useState({ telefonoPago: '', referencia: '', fecha: '' });

  const [tasaBcv, setTasaBcv] = useState<number>(0);
  const [loadingTasa, setLoadingTasa] = useState<boolean>(true);

  // CÁLCULOS DINÁMICOS
  const totalUSD = cart?.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0;
  // Este totalVES es el "crudo" (ej: 2189.27) que se enviará al Banco
  const totalVES = (totalUSD * tasaBcv).toFixed(2); 

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const datosGuardados = localStorage.getItem('datosClienteAtelier');
    if (datosGuardados) {
      setEnvio(JSON.parse(datosGuardados));
    }

    const getExchangeRate = async () => {
      try {
        const response = await fetch('https://api.dolaraldiavzla.com/api/v1/tipo-cambio', {
          headers: { 'Authorization': 'Bearer 2x9Qjpxl5F8CoKK6T395KA' }
        });
        const data = await response.json();
        
        if (data && data.monitors && data.monitors.usd) {
          setTasaBcv(data.monitors.usd.price);
        } else {
          throw new Error("Formato de API incorrecto");
        }
      } catch (error) {
        console.error("Error obteniendo tasa:", error);
        setTasaBcv(36.50); 
      } finally {
        setLoadingTasa(false);
      }
    };

    getExchangeRate();
  },[]);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); 
    if (value.length > 8) value = value.slice(0, 8); 

    let formatted = value;
    if (value.length > 2 && value.length <= 4) {
      formatted = `${value.slice(0, 2)}/${value.slice(2)}`;
    } else if (value.length > 4) {
      formatted = `${value.slice(0, 2)}/${value.slice(2, 4)}/${value.slice(4)}`;
    }
    setPago({ ...pago, fecha: formatted });
  };

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMensaje(null);

    localStorage.setItem('datosClienteAtelier', JSON.stringify(envio));

    const payload = {
      envio,
      pago: {
        amount: totalVES, 
        customerPhoneNumber: pago.telefonoPago,
        refNumber: pago.referencia,
        transactionDate: pago.fecha 
      },
      productos: cart 
    };

    try {
      const res = await fetch('http://localhost:5000/api/pagos/procesar-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (result.success) {
        // 1. Mostramos el mensaje verde SIN vaciar el carrito todavía
        setMensaje({ texto: result.message, tipo: 'exito' });
        
        // 2. Esperamos 4 segundos para que el cliente lea el mensaje...
        setTimeout(() => {
          clearCart();    // 3. Vaciamos el carrito en el último segundo
          navigate('/');  // 4. Lo enviamos al inicio
        }, 4000); 

      } else {
        setMensaje({ texto: result.message, tipo: 'error' });
      }
    } catch (error) {
      console.error("🕵️‍♂️ DETALLE DEL ERROR:", error);
      setMensaje({ texto: "Error de conexión con el servidor.", tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50">
        <h2 className="text-2xl font-black text-slate-800 mb-4 uppercase">Tu bolsa está vacía</h2>
        <Link to="/customizer" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition">
          Ir al Taller de Diseño
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans text-slate-900 pb-20">
      
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/customizer" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold uppercase text-[10px] tracking-widest">
            <ArrowLeft size={16} /> Seguir Comprando
          </Link>
          <div className="bg-slate-900 text-white px-4 py-1 rounded-full text-[10px] font-black tracking-[0.2em]">
            CHECKOUT SEGURO
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-8">
          
          <div className="w-full lg:w-3/5 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit}>
              
              <h2 className="text-lg font-black uppercase tracking-widest mb-4 border-b border-slate-100 pb-2 text-slate-800">1. Datos de Envío</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nombre Completo</label>
                  <input required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none transition" 
                    value={envio.nombre} onChange={(e) => setEnvio({...envio, nombre: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Correo Electrónico</label>
                  <input type="email" required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none transition" 
                    value={envio.email} onChange={(e) => setEnvio({...envio, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Teléfono Móvil</label>
                  <input required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none transition" 
                    value={envio.telefono} onChange={(e) => setEnvio({...envio, telefono: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Dirección Exacta</label>
                  <input required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none transition" 
                    value={envio.direccion} onChange={(e) => setEnvio({...envio, direccion: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Estado</label>
                  <select required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none transition appearance-none" 
                    value={envio.estado} onChange={(e) => setEnvio({...envio, estado: e.target.value})}>
                    <option value="" disabled>Selecciona tu estado</option>
                    {ESTADOS_VENEZUELA.map(estado => (
                      <option key={estado} value={estado}>{estado}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Ciudad</label>
                  <input required placeholder="Ej. Maracay" className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none transition" 
                    value={envio.ciudad} onChange={(e) => setEnvio({...envio, ciudad: e.target.value})} />
                </div>
              </div>

              <h2 className="text-lg font-black uppercase tracking-widest mb-4 border-b border-slate-100 pb-2 text-slate-800">2. Pago Móvil (Mercantil)</h2>
              
              <div className="bg-[#F4F9FF] p-6 rounded-[2rem] mb-8 border border-blue-100 flex flex-col md:flex-row gap-6">
                <div className="flex-1 flex flex-col gap-3">
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Datos Receptores</p>
                  
                  <div className="flex justify-between items-center bg-white border border-blue-100 p-3 rounded-xl shadow-sm">
                    <span className="font-bold text-blue-900 text-sm">Banco: 0105</span>
                    <button type="button" onClick={() => handleCopy('0105', 'banco')} className="text-blue-400 hover:text-blue-600 transition">
                      {copiedField === 'banco' ? <CheckCircle size={16} className="text-green-500"/> : <Copy size={16} />}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-white border border-blue-100 p-3 rounded-xl shadow-sm">
                    <span className="font-bold text-blue-900 text-sm">Tel: 04243454032</span>
                    <button type="button" onClick={() => handleCopy('04243454032', 'tel')} className="text-blue-400 hover:text-blue-600 transition">
                      {copiedField === 'tel' ? <CheckCircle size={16} className="text-green-500"/> : <Copy size={16} />}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-white border border-blue-100 p-3 rounded-xl shadow-sm">
                    <span className="font-bold text-blue-900 text-sm">RIF: J-123456789</span>
                    <button type="button" onClick={() => handleCopy('J123456789', 'rif')} className="text-blue-400 hover:text-blue-600 transition">
                      {copiedField === 'rif' ? <CheckCircle size={16} className="text-green-500"/> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-blue-100 flex flex-col items-center justify-center min-w-[200px]">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Monto a Transferir</p>
                  {loadingTasa ? (
                    <RefreshCw className="animate-spin text-[#00A650] mb-4" size={32} />
                  ) : (
                    // 🔥 SE APLICA EL FORMATO VENEZOLANO AQUÍ
                    <p className="text-3xl font-black text-[#00A650] mb-4">{formatVES(totalVES)} VES</p>
                  )}

                  <button 
                    type="button" 
                    disabled={loadingTasa}
                    // 🔥 COPIAMOS EL FORMATO BONITO (EJ: 2.189,27)
                    onClick={() => handleCopy(formatVES(totalVES), 'monto')}
                    className="flex items-center gap-2 bg-[#E6F6ED] text-[#00A650] px-4 py-2 rounded-lg font-bold text-xs uppercase hover:bg-[#D1EFE0] transition disabled:opacity-50"
                  >
                    {copiedField === 'monto' ? <CheckCircle size={14}/> : <Copy size={14} />}
                    {copiedField === 'monto' ? 'Copiado' : 'Copiar Monto'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tu Teléfono (Origen)</label>
                  <input placeholder="Ej: 04141234567" required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none" 
                    value={pago.telefonoPago} onChange={(e) => setPago({...pago, telefonoPago: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Referencia</label>
                  <input placeholder="Últimos números" required className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none" 
                    value={pago.referencia} onChange={(e) => setPago({...pago, referencia: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Fecha de Pago</label>
                  <input 
                    type="text" 
                    placeholder="DD/MM/YYYY" 
                    required 
                    className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-blue-600 outline-none text-slate-600" 
                    value={pago.fecha} 
                    onChange={handleDateChange} 
                  />
                </div>
              </div>

              <button disabled={loading || loadingTasa} type="submit" 
                className={`w-full bg-[#0F172A] text-white font-black uppercase tracking-widest py-4 rounded-xl transition-all shadow-xl flex justify-center items-center gap-2 ${(loading || loadingTasa) ? 'opacity-50' : 'hover:bg-blue-600 hover:-translate-y-1'}`}>
                {loading ? 'Verificando en Mercantil...' : 'Confirmar Orden Segura'}
              </button>
              
              {mensaje && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
                  className={`mt-6 p-4 rounded-xl text-center font-bold flex items-center justify-center gap-2 ${mensaje.tipo === 'exito' ? 'bg-[#E6F6ED] text-[#00A650]' : 'bg-red-100 text-red-800'}`}>
                  {mensaje.tipo === 'exito' && <CheckCircle size={20} />} {mensaje.texto}
                </motion.div>
              )}
            </form>
          </div>

          <div className="w-full lg:w-2/5">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 sticky top-24">
              <h3 className="text-lg font-black uppercase tracking-widest mb-6 border-b border-slate-100 pb-2 text-slate-800">Resumen de tu Arte</h3>
              
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6">
                {cart.map((item: any, index: number) => (
                  <div key={index} className="flex gap-4 items-center bg-slate-50 p-3 rounded-2xl">
                    <div className="w-16 h-16 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center relative overflow-hidden">
                      {item.logo ? <img src={item.logo} className="w-10 h-10 object-contain z-10" /> : <div className="w-8 h-8 rounded-full shadow-inner" style={{ backgroundColor: item.shirtColor === 'white' ? '#fff' : item.shirtColor === 'black' ? '#111' : '#1B2E4B' }}></div>}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-black uppercase text-slate-800">{item.model === 'short' ? 'Manga Corta' : item.model === 'long' ? 'Manga Larga' : 'Crop Top'}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Talla {item.size} • Cant: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      {/* 🔥 APLICAMOS FORMATO DE USD AQUÍ */}
                      <p className="font-bold text-slate-900">${formatUSD(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-6 border-t border-slate-100">
                <div className="flex justify-between items-center text-slate-500 font-medium text-sm">
                  <p>Subtotal (USD)</p>
                  <p>${formatUSD(totalUSD)}</p>
                </div>
                <div className="flex justify-between items-center text-slate-500 font-medium text-sm">
                  <p>Tasa de Cambio BCV</p>
                  <p>{loadingTasa ? <span className="animate-pulse">Actualizando...</span> : `${formatVES(tasaBcv)} VES`}</p>
                </div>
                <div className="flex justify-between items-center pt-4 mt-2 border-t border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total a Pagar</p>
                  <p className="font-black text-2xl text-[#00A650]">
                    {/* 🔥 SE APLICA EL FORMATO VENEZOLANO AQUÍ */}
                    {loadingTasa ? <RefreshCw className="animate-spin text-[#00A650] inline" size={24}/> : `${formatVES(totalVES)} VES`}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};