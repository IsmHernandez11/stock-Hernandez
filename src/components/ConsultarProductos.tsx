import { useEffect, useState } from "react";
import {
  CATEGORIAS,
  escucharProductosPorFiltro,
  type Product,
} from "../services/productService";

interface FiltroActivo {
  categoria: string;
  soloConStock: boolean;
}

function ConsultarProductos() {
  const [categoria, setCategoria] = useState<string>("Tecnología");
  const [soloConStock, setSoloConStock] = useState(true);
  const [filtroActivo, setFiltroActivo] = useState<FiltroActivo | null>(null);
  const [productos, setProductos] = useState<Product[]>([]);
  const [consultado, setConsultado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!filtroActivo) return;

    const cancelar = escucharProductosPorFiltro(
      filtroActivo.categoria,
      filtroActivo.soloConStock,
      (resultado) => {
        setProductos(resultado);
        setConsultado(true);
        setCargando(false);
      },
      () => {
        setError(
          "No se pudo realizar la consulta. Revisa el índice de Firestore."
        );
        setCargando(false);
      }
    );

    return () => cancelar();
  }, [filtroActivo]);

  const buscarProductos = () => {
    setCargando(true);
    setError("");
    setFiltroActivo({ categoria, soloConStock });
  };

  return (
    <section className="product-list">
      <h2>Consultar productos</h2>

      <p className="list-subtitle">
        Filtra productos por categoría y disponibilidad en Firestore en tiempo
        real, ordenados por stock de menor a mayor.
      </p>

      <div className="query-controls">
        <label className="query-field">
          Categoría
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="Todas">Todas</option>
            {CATEGORIAS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="query-checkbox">
          <input
            type="checkbox"
            checked={soloConStock}
            onChange={(e) => setSoloConStock(e.target.checked)}
          />
          Solo con stock mayor que cero
        </label>

        <button
          type="button"
          className="btn-primary"
          onClick={buscarProductos}
          disabled={cargando}
        >
          {cargando ? "Consultando..." : "Consultar productos"}
        </button>
      </div>

      {error && (
        <div className="feedback-banner error">
          <span>{error}</span>
        </div>
      )}

      {consultado && (
        <>
          <h3>Resultados encontrados: {productos.length}</h3>

          {productos.length === 0 ? (
            <p className="empty-state">
              No hay productos que cumplan los criterios.
            </p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Proveedor</th>
                    <th>Ciudad</th>
                  </tr>
                </thead>

                <tbody>
                  {productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>{producto.nombre}</td>
                      <td>{producto.categoria}</td>
                      <td>${Number(producto.precio || 0).toFixed(2)}</td>
                      <td>{producto.stock}</td>
                      <td>{producto.proveedor?.nombre}</td>
                      <td>{producto.proveedor?.ciudad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ConsultarProductos;
