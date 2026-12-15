import { useEffect, useState } from "react";
import {
  escucharProductosPaginados,
  type Product,
} from "../services/productService";
import type {
  QueryDocumentSnapshot,
  DocumentData,
} from "firebase/firestore";

function ProductPagination() {
  const [productos, setProductos] = useState<Product[]>([]);
  const [ultimoVisible, setUltimoVisible] =
    useState<QueryDocumentSnapshot<DocumentData>>();
  const [cursores, setCursores] = useState<
    (QueryDocumentSnapshot<DocumentData> | undefined)[]
  >([undefined]);

  const [paginaActual, setPaginaActual] = useState(0);
  const [hayMas, setHayMas] = useState(false);
  const [cargando, setCargando] = useState(true);

  const cursorActual = cursores[paginaActual];

  // Escuchar página actual en tiempo real con onSnapshot
  useEffect(() => {
    const cancelar = escucharProductosPaginados(
      cursorActual,
      (resultado) => {
        setProductos(resultado.productos);
        setUltimoVisible(resultado.ultimoVisible);
        setHayMas(resultado.hayMas);
        setCargando(false);
      },
      () => {
        setCargando(false);
      }
    );

    return () => cancelar();
  }, [cursorActual]);

  // SIGUIENTE PÁGINA
  const siguientePagina = () => {
    if (!ultimoVisible || !hayMas) return;

    setCargando(true);
    setCursores((actuales) => [
      ...actuales.slice(0, paginaActual + 1),
      ultimoVisible,
    ]);
    setPaginaActual(paginaActual + 1);
  };

  // PÁGINA ANTERIOR
  const paginaAnterior = () => {
    if (paginaActual === 0) return;

    setCargando(true);
    setCursores((actuales) => actuales.slice(0, paginaActual));
    setPaginaActual(paginaActual - 1);
  };

  if (cargando && productos.length === 0) {
    return <p>Cargando productos...</p>;
  }

  return (
    <section className="product-list">
      <h2>Productos paginados</h2>

      <p className="list-subtitle">
        Página {paginaActual + 1} - Mostrando {productos.length} productos
      </p>

      {productos.length === 0 ? (
        <p className="empty-state">No hay productos para mostrar.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
              </tr>
            </thead>

            <tbody>
              {productos.map((producto) => (
                <tr key={producto.id}>
                  <td>{producto.nombre}</td>
                  <td>{producto.categoria}</td>
                  <td>${Number(producto.precio || 0).toFixed(2)}</td>
                  <td>{producto.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination-buttons">
        <button
          onClick={paginaAnterior}
          disabled={paginaActual === 0 || cargando}
        >
          Anterior
        </button>

        <button
          onClick={siguientePagina}
          disabled={!hayMas || cargando}
        >
          Siguiente
        </button>
      </div>
    </section>
  );
}

export default ProductPagination;
