import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Save, Plus, Trash2, Power, Lock, LayoutDashboard } from 'lucide-react';
import { motion } from 'framer-motion';

export const AdminDashboard = () => {
  // === SISTEMA DE LOGIN BÁSICO ===
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState(false);

  // === ESTADOS DE LA BASE DE DATOS ===
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: 'exito' | 'error' } | null>(null);

  const [precioBase, setPrecioBase] = useState<number>(0);
  const [colores, setColores] = useState<any[]>([]);
  const [modelos, setModelos] = useState<any[]>([]);
  const [tallas, setTallas] = useState<string>('');

  // 1. VALIDAR CONTRASEÑA
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin2026') { // 🔑 CAMBIA TU CONTRASEÑA AQUÍ
      setIsAuthenticated(true);
      fetchData();
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  // 2. CARGAR DATOS DE FIREBASE
  const fetchData = async () => {
    try {
      const docRef = doc(db, 'tienda', 'configuracion');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPrecioBase(data.precioBase || 0);
        setColores(data.colores || []);
        setModelos(data.modelos || []);
        setTallas(data.tallas ? data.tallas.join(', ') : '');
      }
    } catch (error) {
      console.error("Error cargando datos", error);
    } finally {
      setLoading(false);
    }
  };

  // 3. GUARDAR CAMBIOS EN FIREBASE
  const handleSave = async () => {
    setSaving(true);
    setMensaje(null);
    try {
      const docRef = doc(db, 'tienda', 'configuracion');
      // Convertimos las tallas de texto separado por comas a un Arreglo real
      const tallasArray = tallas.split(',').map(t => t.trim()).filter(t => t !== '');
      
      await setDoc(docRef, {
        precioBase: Number(precioBase),
        tallas: tallasArray,
        colores: colores,
        modelos: modelos
      });

      setMensaje({ texto: '¡Cambios guardados en vivo!', tipo: 'exito' });
      setTimeout(() => setMensaje(null), 3000);
    } catch (error) {
      console.error(error);
      setMensaje({ texto: 'Error al guardar.', tipo: 'error' });
    } finally {
      setSaving(false);
    }
  };

  // === FUNCIONES PARA GESTIONAR ARREGLOS ===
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

  // === PANTALLA CARGANDO ===
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  // === PANEL DE CONTROL PRINCIPAL ===
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 pb-24">
      {/* HEADER FIJO */}
      <nav className="bg-slate-900 text-white px-6 py-4 sticky top-0 z-50 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="text-blue-400" />
          <h1 className="font-black tracking-widest uppercase">Atelier Admin</h1>
        </div>
        <div className="flex gap-4 items-center">
          {mensaje && <span className={`text-sm font-bold ${mensaje.tipo === 'exito' ? 'text-green-400' : 'text-red-400'}`}>{mensaje.texto}</span>}
          <button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition disabled:opacity-50">
            {saving ? 'Guardando...' : <><Save size={18} /> Guardar Cambios</>}
          </button>
          <button onClick={() => setIsAuthenticated(false)} className="text-slate-400 hover:text-white transition"><Power size={20} /></button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-6 space-y-8 mt-8">
        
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
            <button onClick={addColor} className="text-sm bg-blue-50 text-blue-600 font-bold px-4 py-2 rounded-lg hover:bg-blue-100 flex items-center gap-1"><Plus size={16}/> Añadir Color</button>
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
            <button onClick={addModel} className="text-sm bg-blue-50 text-blue-600 font-bold px-4 py-2 rounded-lg hover:bg-blue-100 flex items-center gap-1"><Plus size={16}/> Añadir Modelo</button>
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
                  <input type="text" value={modelo.img} onChange={(e) => updateModel(index, 'img', e.target.value)} placeholder="Ruta de imagen (Ej: /white-shirt.png)" className="text-xs text-blue-500 bg-transparent outline-none w-full" />
                  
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

      </div>
    </div>
  );
};