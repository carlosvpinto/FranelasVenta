import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
// 🔥 IMPORTAMOS LAS NUEVAS FUNCIONES PARA LEER Y ACTUALIZAR PEDIDOS
import { doc, getDoc, setDoc, collection, getDocs, updateDoc } from 'firebase/firestore';
import { Save, Plus, Trash2, Power, Lock, LayoutDashboard, ShoppingBag, Truck, CheckCircle, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: 'exito' | 'error' } | null>(null);

  // === SISTEMA DE PESTAÑAS ===
  const [activeTab, setActiveTab] = useState<'tienda' | 'ventas'>('ventas');

  // === ESTADOS DE LA TIENDA ===
  const [precioBase, setPrecioBase] = useState<number>(0);
  const [colores, setColores] = useState<any[]>([]);
  const [modelos, setModelos] = useState<any[]>([]);
  const [tallas, setTallas] = useState<string>('');

  // === ESTADOS DE LOS PEDIDOS ===
  const [pedidos, setPedidos] = useState<any[]>([]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin2026') {
      setIsAuthenticated(true);
      fetchData();
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. CARGAR CONFIGURACIÓN DE LA TIENDA
      const docRef = doc(db, 'tienda', 'configuracion');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPrecioBase(data.precioBase || 0);
        setColores(data.colores || []);
        setModelos(data.modelos || []);
        setTallas(data.tallas ? data.tallas.join(', ') : '');
      }

      // 2. CARGAR TODOS LOS PEDIDOS
      const pedidosSnapshot = await getDocs(collection(db, 'pedidos'));
      const pedidosList = pedidosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Ordenar pedidos por fecha (los más nuevos primero)
      pedidosList.sort((a: any, b: any) => {
        const timeA = a.fechaCompra?.seconds || 0;
        const timeB = b.fechaCompra?.seconds || 0;
        return timeB - timeA;
      });

      setPedidos(pedidosList);

    } catch (error) {
      console.error("Error cargando datos", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    setMensaje(null);
    try {
      const docRef = doc(db, 'tienda', 'configuracion');
      const tallasArray = tallas.split(',').map(t => t.trim()).filter(t => t !== '');
      
      await setDoc(docRef, {
        precioBase: Number(precioBase),
        tallas: tallasArray,
        colores: colores,
        modelos: modelos
      });

      setMensaje({ texto: '¡Tienda actualizada!', tipo: 'exito' });
      setTimeout(() => setMensaje(null), 3000);
    } catch (error) {
      console.error(error);
      setMensaje({ texto: 'Error al guardar.', tipo: 'error' });
    } finally {
      setSaving(false);
    }
  };

// 🔥 FUNCIÓN ACTUALIZADA: MARCAR PEDIDO COMO ENVIADO
  const marcarComoEnviado = async (pedidoId: string) => {
    // 1. Le pedimos al administrador el número de guía
    const tracking = window.prompt("Por favor, ingresa el número de Tracking o Guía de envío:");
    
    // Si le da a cancelar o lo deja vacío, no hacemos nada
    if (!tracking) return; 

    setMensaje({ texto: 'Procesando envío y notificando al cliente...', tipo: 'exito' });

    try {
      // 2. Enviamos la orden al Backend para que guarde y mande el correo
      const res = await fetch('http://localhost:5000/api/pagos/marcar-enviado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pedidoId, tracking })
      });

      const result = await res.json();

      if (result.success) {
        // Actualizamos visualmente la lista sin recargar la página
        setPedidos(pedidos.map(p => p.id === pedidoId ? { ...p, estadoPedido: 'Enviado', trackingNumber: tracking } : p));
        setMensaje({ texto: '¡Notificación enviada al cliente con éxito!', tipo: 'exito' });
      } else {
        setMensaje({ texto: result.message, tipo: 'error' });
      }
      setTimeout(() => setMensaje(null), 4000);
    } catch (error) {
      console.error("Error actualizando pedido:", error);
      setMensaje({ texto: 'Error de conexión con el servidor.', tipo: 'error' });
    }
  };

  const addColor = () => setColores([...colores, { name: 'nuevo', hex: '#000000', label: 'Nuevo Color', disponible: true }]);
  const updateColor = (index: number, field: string, value: any) => {
    const newColors = [...colores];
    newColors[index][field] = value;
    setColores(newColors);
  };
  const removeColor = (index: number) => setColores(colores.filter((_, i) => i !== index));

  const addModel = () => setModelos([...modelos, { id: 'nuevo', label: 'Nuevo Modelo', img: '/nueva-img.png', disponible: true }]);
  const updateModel = (index: number, field: string, value: any) => {
    const newModels = [...modelos];
    newModels[index][field] = value;
    setModelos(newModels);
  };
  const removeModel = (index: number) => setModelos(modelos.filter((_, i) => i !== index));


  // === PANTALLA DE LOGIN ===
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-black mb-6 text-slate-800">Acceso Restringido</h2>
          <input 
            type="password" 
            placeholder="Contraseña Maestra" 
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 focus:ring-2 focus:ring-blue-600 outline-none text-center font-bold tracking-widest"
          />
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition">Entrar al Panel</button>
          {loginError && <p className="text-red-500 font-bold mt-4 text-sm animate-pulse">Contraseña incorrecta</p>}
        </form>
      </div>
    );
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 pb-24">
      {/* HEADER FIJO */}
      <nav className="bg-slate-900 text-white px-6 py-4 sticky top-0 z-50 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="text-blue-400" />
          <h1 className="font-black tracking-widest uppercase hidden md:block">Atelier Admin</h1>
        </div>
        
        {/* NAVEGACIÓN DE PESTAÑAS */}
        <div className="flex bg-slate-800 rounded-xl p-1">
          <button 
            onClick={() => setActiveTab('ventas')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'ventas' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <ShoppingBag size={16} /> Ventas
          </button>
          <button 
            onClick={() => setActiveTab('tienda')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'tienda' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <Package size={16} /> Tienda
          </button>
        </div>

        <div className="flex gap-4 items-center">
          {mensaje && <span className={`text-sm font-bold hidden md:block ${mensaje.tipo === 'exito' ? 'text-green-400' : 'text-red-400'}`}>{mensaje.texto}</span>}
          <button onClick={() => setIsAuthenticated(false)} className="text-slate-400 hover:text-white transition bg-slate-800 p-2 rounded-lg"><Power size={20} /></button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 mt-4">
        
        <AnimatePresence mode="wait">
          
          {/* ==============================================
              PESTAÑA 1: GESTIÓN DE VENTAS (NUEVO)
              ============================================== */}
          {activeTab === 'ventas' && (
            <motion.div key="ventas" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Órdenes Recientes</h2>
                <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 font-bold text-sm">
                  Total Pedidos: <span className="text-blue-600">{pedidos.length}</span>
                </div>
              </div>

              {pedidos.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl text-center shadow-sm border border-slate-100">
                  <ShoppingBag size={48} className="mx-auto text-slate-300 mb-4" />
                  <h3 className="text-xl font-bold text-slate-500">Aún no hay pedidos</h3>
                  <p className="text-slate-400 mt-2">Los pedidos pagados aparecerán aquí automáticamente.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {pedidos.map((pedido) => (
                    <div key={pedido.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                      
                      {/* HEADER DEL PEDIDO */}
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4 mb-4 gap-4">
                        <div>
                          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">ID Pedido: {pedido.id}</p>
                          <p className="text-lg font-bold text-slate-800">
                            {new Date(pedido.fechaCompra?.seconds * 1000).toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <div className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 ${pedido.estadoPedido === 'Enviado' ? 'bg-[#E6F6ED] text-[#00A650]' : 'bg-orange-100 text-orange-600'}`}>
                          {pedido.estadoPedido === 'Enviado' ? <CheckCircle size={16} /> : <Truck size={16} />}
                          {pedido.estadoPedido}
                        </div>
                      </div>

                      {/* CUERPO DEL PEDIDO (3 COLUMNAS) */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Datos del Cliente */}
                        <div className="bg-slate-50 p-4 rounded-2xl">
                          <h4 className="font-black text-xs text-blue-600 uppercase tracking-widest mb-3">1. Datos del Cliente</h4>
                          <p className="font-bold text-slate-800">{pedido.cliente?.nombre}</p>
                          <p className="text-sm text-slate-600">📞 {pedido.cliente?.telefono}</p>
                          <p className="text-sm text-slate-600">✉️ {pedido.cliente?.email}</p>
                          <div className="mt-3 pt-3 border-t border-slate-200">
                            <p className="text-xs font-bold text-slate-500 uppercase">Dirección de Envío:</p>
                            <p className="text-sm text-slate-800 font-medium">{pedido.cliente?.direccion}</p>
                            <p className="text-sm text-slate-800 font-medium">{pedido.cliente?.ciudad}, {pedido.cliente?.estado}</p>
                          </div>
                        </div>

                        {/* Productos */}
                        <div className="bg-slate-50 p-4 rounded-2xl">
                          <h4 className="font-black text-xs text-blue-600 uppercase tracking-widest mb-3">2. Productos ({pedido.productos?.length})</h4>
                          <ul className="space-y-3">
                            {pedido.productos?.map((prod: any, idx: number) => (
                              <li key={idx} className="flex justify-between items-center bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                                <div>
                                  <p className="font-bold text-sm text-slate-800 uppercase">{prod.quantity}x {prod.model}</p>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Color: {prod.shirtColor} | Talla: {prod.size}</p>
                                </div>
                                {/* Si hay logo, mostramos un cuadrito chiquito */}
                                {prod.logo && <img src={prod.logo} className="w-8 h-8 object-contain bg-slate-50 rounded p-1 border border-slate-100" />}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Datos de Pago y Acción */}
                        <div className="bg-slate-50 p-4 rounded-2xl flex flex-col justify-between">
                          <div>
                            <h4 className="font-black text-xs text-blue-600 uppercase tracking-widest mb-3">3. Pago Mercantil</h4>
                            <p className="text-2xl font-black text-[#00A650] mb-2">{pedido.pagoInfo?.amount} VES</p>
                            <p className="text-sm text-slate-600"><strong>Ref:</strong> {pedido.pagoInfo?.refNumber}</p>
                            <p className="text-sm text-slate-600"><strong>Origen:</strong> {pedido.pagoInfo?.customerPhoneNumber}</p>
                            <p className="text-sm text-slate-600"><strong>Fecha Pago:</strong> {pedido.pagoInfo?.transactionDate}</p>
                          </div>
                          
                          {pedido.estadoPedido !== 'Enviado' && (
                            <button 
                              onClick={() => marcarComoEnviado(pedido.id)}
                              className="mt-4 w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-blue-600 transition uppercase tracking-widest text-xs shadow-md"
                            >
                              Marcar como Enviado
                            </button>
                          )}
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ==============================================
              PESTAÑA 2: CONFIGURACIÓN DE TIENDA (LO QUE YA TENÍAMOS)
              ============================================== */}
          {activeTab === 'tienda' && (
            <motion.div key="tienda" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
              
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Catálogo y Precios</h2>
                <button onClick={handleSaveConfig} disabled={saving} className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-bold flex items-center gap-2 text-white transition disabled:opacity-50 shadow-lg">
                  {saving ? 'Guardando...' : <><Save size={18} /> Guardar Tienda</>}
                </button>
              </div>

              {/* SECCIÓN 1: PRECIO Y TALLAS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="font-black uppercase tracking-widest text-slate-400 text-xs mb-4">Precio Base (USD)</h3>
                  <div className="flex items-center">
                    <span className="text-3xl font-black text-slate-300 mr-2">$</span>
                    <input type="number" step="0.01" value={precioBase} onChange={(e) => setPrecioBase(Number(e.target.value))} className="text-4xl font-black text-blue-600 outline-none w-full bg-transparent" />
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="font-black uppercase tracking-widest text-slate-400 text-xs mb-4">Tallas (Separadas por coma)</h3>
                  <input type="text" value={tallas} onChange={(e) => setTallas(e.target.value)} className="w-full border border-slate-200 p-3 rounded-xl font-bold uppercase outline-none focus:border-blue-500" placeholder="Ej: S, M, L, XL" />
                </div>
              </div>

              {/* SECCIÓN 2: COLORES */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                  <h3 className="font-black uppercase tracking-widest text-slate-800">Catálogo de Colores</h3>
                  <button onClick={addColor} className="text-sm bg-blue-50 text-blue-600 font-bold px-4 py-2 rounded-lg hover:bg-blue-100 flex items-center gap-1"><Plus size={16}/> Añadir</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {colores.map((color, index) => (
                    <motion.div key={index} layout className="border border-slate-200 p-4 rounded-xl flex flex-col gap-3 relative group bg-slate-50">
                      <button onClick={() => removeColor(index)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 bg-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                      <div className="flex items-center gap-3">
                        <input type="color" value={color.hex} onChange={(e) => updateColor(index, 'hex', e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0 p-0" />
                        <input type="text" value={color.label} onChange={(e) => updateColor(index, 'label', e.target.value)} placeholder="Nombre (Ej. Blanco)" className="font-bold bg-transparent outline-none border-b border-slate-300 w-full focus:border-blue-500" />
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <input type="text" value={color.name} onChange={(e) => updateColor(index, 'name', e.target.value)} placeholder="ID (Ej. white)" className="text-xs text-slate-500 bg-transparent outline-none w-1/2" />
                        <label className="flex items-center gap-2 cursor-pointer">
                          <span className={`text-xs font-bold ${color.disponible ? 'text-green-500' : 'text-slate-400'}`}>{color.disponible ? 'ACTIVO' : 'AGOTADO'}</span>
                          <input type="checkbox" checked={color.disponible} onChange={(e) => updateColor(index, 'disponible', e.target.checked)} className="w-4 h-4 accent-green-500" />
                        </label>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* SECCIÓN 3: MODELOS */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                  <h3 className="font-black uppercase tracking-widest text-slate-800">Modelos de Franela</h3>
                  <button onClick={addModel} className="text-sm bg-blue-50 text-blue-600 font-bold px-4 py-2 rounded-lg hover:bg-blue-100 flex items-center gap-1"><Plus size={16}/> Añadir</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {modelos.map((modelo, index) => (
                    <motion.div key={index} layout className="border border-slate-200 p-4 rounded-xl flex gap-4 relative group bg-slate-50 items-center">
                      <button onClick={() => removeModel(index)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 bg-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                      <div className="w-20 h-20 bg-white rounded-lg border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                        <img src={modelo.img} alt="preview" className="max-h-full object-contain p-1" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/150?text=IMG'} />
                      </div>
                      <div className="flex flex-col gap-2 w-full">
                        <input type="text" value={modelo.label} onChange={(e) => updateModel(index, 'label', e.target.value)} placeholder="Nombre del Modelo" className="font-bold bg-transparent outline-none border-b border-slate-300 focus:border-blue-500" />
                        <input type="text" value={modelo.img} onChange={(e) => updateModel(index, 'img', e.target.value)} placeholder="Ruta de imagen" className="text-xs text-blue-500 bg-transparent outline-none w-full" />
                        <div className="flex justify-between items-center mt-1">
                          <input type="text" value={modelo.id} onChange={(e) => updateModel(index, 'id', e.target.value)} placeholder="ID único" className="text-xs text-slate-400 font-mono outline-none bg-transparent w-1/3" />
                          <label className="flex items-center gap-2 cursor-pointer">
                            <span className={`text-xs font-bold ${modelo.disponible ? 'text-green-500' : 'text-slate-400'}`}>{modelo.disponible ? 'ACTIVO' : 'AGOTADO'}</span>
                            <input type="checkbox" checked={modelo.disponible} onChange={(e) => updateModel(index, 'disponible', e.target.checked)} className="w-4 h-4 accent-green-500" />
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};