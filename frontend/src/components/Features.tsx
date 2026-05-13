import { Upload, Zap, ShieldCheck } from 'lucide-react';

const features = [
  { icon: <Upload className="text-blue-600" />, title: "Sube tu PNG", desc: "Soporte total para transparencias y alta resolución." },
  { icon: <Zap className="text-blue-600" />, title: "Entrega Rápida", desc: "Imprimimos y enviamos tu franela en menos de 48h." },
  { icon: <ShieldCheck className="text-blue-600" />, title: "Calidad Premium", desc: "Algodón 100% y tintas que no se caen con el lavado." },
];

export default function Features() {
  return (
    <section className="py-20 bg-gray-50 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
        {features.map((f, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="mb-4">{f.icon}</div>
            <h3 className="text-xl font-bold mb-2">{f.title}</h3>
            <p className="text-gray-500">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}