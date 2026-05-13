export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-2xl font-black text-blue-400">CustomShirt Studio</div>
        <div className="flex gap-8 text-gray-400">
          <a href="#" className="hover:text-white">Catálogo</a>
          <a href="#" className="hover:text-white">Tallas</a>
          <a href="#" className="hover:text-white">Contacto</a>
        </div>
        <p className="text-gray-500 text-sm">© 2026 CustomShirt Studio. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}