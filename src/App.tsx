
import { useEffect, useState } from "react";
import ProductForm from "./components/ProductForm";
import ProductList from "./components/ProductList";
import ConsultarProductos from "./components/ConsultarProductos";
import ProductPagination from "./components/ProductPagination";
import {
  IS_DEMO_MODE,
  escucharProductos,
  type Product,
} from "./services/productService";
import "./App.css";

type Seccion =
  | "inicio"
  | "registro"
  | "inventario"
  | "consultas"
  | "paginacion";

function App() {
  const [seccion, setSeccion] = useState<Seccion>("inicio");
  const [productos, setProductos] = useState<Product[]>([]);
  const [cargandoResumen, setCargandoResumen] = useState(true);

  useEffect(() => {
    const cancelar = escucharProductos(
      (lista) => {
        setProductos(lista);
        setCargandoResumen(false);
      },
      () => {
        setCargandoResumen(false);
      }
    );

    return () => cancelar();
  }, []);

  const totalProductos = productos.length;
  const totalUnidades = productos.reduce(
    (acum, p) => acum + Number(p.stock || 0),
    0
  );
  const valorInventario = productos.reduce(
    (acum, p) => acum + Number(p.precio || 0) * Number(p.stock || 0),
    0
  );
  const productosStockBajo = productos.filter(
    (p) => Number(p.stock || 0) <= 5
  );

  const menu = [
    { id: "inicio", icono: "⌂", nombre: "Dashboard" },
    { id: "registro", icono: "+", nombre: "Registrar producto" },
    { id: "inventario", icono: "▦", nombre: "Inventario" },
    { id: "consultas", icono: "⌕", nombre: "Consultas" },
    { id: "paginacion", icono: "☷", nombre: "Paginación" },
  ];

  const titulos: Record<Seccion, string> = {
    inicio: "Dashboard",
    registro: "Registrar producto",
    inventario: "Gestión de inventario",
    consultas: "Consultas de productos",
    paginacion: "Productos paginados",
  };

  return (
    <main className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">M</div>
          <div>
            <h2>MINISTOCK</h2>
            <span>INVENTORY SYSTEM</span>
          </div>
        </div>

        <div className="sidebar-label">MENÚ PRINCIPAL</div>

        <nav className="sidebar-nav">
          {menu.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                seccion === item.id ? "active" : ""
              }`}
              onClick={() => setSeccion(item.id as Seccion)}
            >
              <span className="nav-icon">{item.icono}</span>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar">A</div>
          <div>
            <strong>Administrador</strong>
            <span>Panel de control</span>
          </div>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">MINISTOCK / SISTEMA</span>
            <h1>{titulos[seccion]}</h1>
          </div>

          <div className="system-status">
            <span className="status-dot"></span>
            {IS_DEMO_MODE ? "Modo Demo" : "Sistema activo"}
          </div>
        </header>

        <div className="page-content">
          {seccion === "inicio" && (
            <section className="welcome-panel">
              <span className="welcome-label">CENTRO DE CONTROL</span>
              <h2>Bienvenido a MiniStock</h2>
              <p>
                Administra tus productos, consulta el inventario
                y controla tus registros desde un solo lugar.
              </p>

              <button onClick={() => setSeccion("inventario")}>
                Ver inventario →
              </button>

              <div className="kpi-grid">
                <div className="kpi-card">
                  <span>PRODUCTOS</span>
                  <strong>{cargandoResumen ? "..." : totalProductos}</strong>
                  <small>Registrados en catálogo</small>
                </div>

                <div className="kpi-card">
                  <span>UNIDADES EN STOCK</span>
                  <strong>{cargandoResumen ? "..." : totalUnidades}</strong>
                  <small>Existencias totales</small>
                </div>

                <div className="kpi-card">
                  <span>VALOR DEL INVENTARIO</span>
                  <strong>
                    {cargandoResumen
                      ? "..."
                      : `$${valorInventario.toFixed(2)}`}
                  </strong>
                  <small>Capital acumulado</small>
                </div>

                <div
                  className={`kpi-card ${
                    productosStockBajo.length > 0 ? "kpi-warning" : ""
                  }`}
                >
                  <span>STOCK BAJO (≤ 5)</span>
                  <strong>
                    {cargandoResumen ? "..." : productosStockBajo.length}
                  </strong>
                  <small>Requieren reposición</small>
                </div>
              </div>

              {!cargandoResumen && productosStockBajo.length > 0 && (
                <div className="low-stock-alert">
                  <div>
                    <strong>Alerta de inventario bajo:</strong>{" "}
                    {productosStockBajo
                      .slice(0, 4)
                      .map((p) => `${p.nombre} (${p.stock})`)
                      .join(", ")}
                    {productosStockBajo.length > 4 &&
                      ` y ${productosStockBajo.length - 4} más`}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeccion("inventario")}
                  >
                    Revisar →
                  </button>
                </div>
              )}

              <div className="welcome-grid">
                <button onClick={() => setSeccion("registro")}>
                  <span>＋</span>
                  <strong>Registrar producto</strong>
                  <small>Agregar un nuevo producto</small>
                </button>

                <button onClick={() => setSeccion("inventario")}>
                  <span>▦</span>
                  <strong>Inventario</strong>
                  <small>Consultar y administrar productos</small>
                </button>

                <button onClick={() => setSeccion("consultas")}>
                  <span>⌕</span>
                  <strong>Consultas</strong>
                  <small>Buscar productos por filtros</small>
                </button>

                <button onClick={() => setSeccion("paginacion")}>
                  <span>☷</span>
                  <strong>Paginación</strong>
                  <small>Visualizar productos por páginas</small>
                </button>
              </div>
            </section>
          )}

          {seccion === "registro" && <ProductForm />}

          {seccion === "inventario" && <ProductList />}

          {seccion === "consultas" && <ConsultarProductos />}

          {seccion === "paginacion" && <ProductPagination />}
        </div>

        <footer className="main-footer">
          MINISTOCK © 2026 · Sistema de gestión de inventario
        </footer>
      </section>
    </main>
  );
}

export default App;
