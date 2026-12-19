import { useState } from 'react'
import ProductoForm from './pages/ProductoForm'
import ProductoLista from './componentes/ProductosLista'
import type { Producto } from './services/productosServices';
import ProductoListaPaginacion from './componentes/ProductosListaPaginacion';
import { FiCpu, FiCloud } from "react-icons/fi";

function App() {

  const [editarProducto, setEditarProducto] = useState<Producto | null>(null);


  return (

    <div className="app-shell">
      <header className="hero-header">
        <div className="hero-badge">
          <FiCloud /> Cloud Firestore Sync
        </div>
        <h1 className="hero-title">
          <span className="hero-icon">
            <FiCpu />
          </span>
          <span>
            Mini<span className="hero-accent">Stock</span>
          </span>
        </h1>
        <p className="hero-subtitle">
          Sistema de Inventario en Tiempo Real con Cloud Firestore
        </p>
      </header>
      <ProductoForm
        key={editarProducto?.id ?? "Nuevo"}
        productoEditar={editarProducto}
        onGuardado={() => {
          setEditarProducto(null);
        }}
      />
      <ProductoLista
        onEditar={setEditarProducto}
      />
      <ProductoListaPaginacion
        onEditar={setEditarProducto}
      />
    </div>
  )
}

export default App
