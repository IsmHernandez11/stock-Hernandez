import { useEffect, useState } from "react";
import {
  CATEGORIAS,
  escucharProductos,
  editarProducto,
  eliminarProducto,
  type Product,
} from "../services/productService";

interface Feedback {
  tipo: "exito" | "error";
  texto: string;
}

interface EditFormState {
  id: string;
  nombre: string;
  categoria: string;
  precio: string;
  stock: string;
  proveedorNombre: string;
  proveedorCiudad: string;
}

function ProductList() {
  const [productos, setProductos] = useState<Product[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [productoEditar, setProductoEditar] = useState<EditFormState | null>(
    null
  );
  const [productoEliminar, setProductoEliminar] = useState<Product | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Escuchar cambios de Firebase en tiempo real
  useEffect(() => {
    const cancelarSuscripcion = escucharProductos(
      (resultado) => {
        setProductos(resultado);
        setCargando(false);
      },
      (error) => {
        console.error("Error al escuchar productos:", error);
        setFeedback({
          tipo: "error",
          texto: "No se pudieron cargar los productos en tiempo real.",
        });
        setCargando(false);
      }
    );

    return () => {
      cancelarSuscripcion();
    };
  }, []);

  const mostrarFeedback = (tipo: "exito" | "error", texto: string) => {
    setFeedback({ tipo, texto });
  };

  // Guardar cambios del producto
  const guardarCambios = async () => {
    if (!productoEditar?.id) return;

    const precioNumero = Number(productoEditar.precio);
    const stockNumero = Number(productoEditar.stock);

    if (
      !productoEditar.nombre.trim() ||
      !productoEditar.categoria.trim() ||
      !productoEditar.proveedorNombre.trim() ||
      !productoEditar.proveedorCiudad.trim() ||
      productoEditar.precio.trim() === "" ||
      productoEditar.stock.trim() === "" ||
      Number.isNaN(precioNumero) ||
      Number.isNaN(stockNumero) ||
      precioNumero < 0 ||
      stockNumero < 0
    ) {
      mostrarFeedback("error", "Completa los campos y evita valores negativos.");
      return;
    }

    const productoNormalizado: Product = {
      id: productoEditar.id,
      nombre: productoEditar.nombre.trim(),
      categoria: productoEditar.categoria.trim(),
      precio: precioNumero,
      stock: stockNumero,
      proveedor: {
        nombre: productoEditar.proveedorNombre.trim(),
        ciudad: productoEditar.proveedorCiudad.trim(),
      },
    };

    try {
      setGuardando(true);
      await editarProducto(productoEditar.id, productoNormalizado);

      setProductoEditar(null);
      mostrarFeedback("exito", "Producto actualizado correctamente.");
    } catch (error) {
      console.error("Error al editar:", error);
      mostrarFeedback("error", "No se pudo actualizar el producto.");
    } finally {
      setGuardando(false);
    }
  };

  // Eliminar producto confirmado
  const confirmarEliminacion = async () => {
    if (!productoEliminar?.id) return;

    try {
      setEliminando(true);
      await eliminarProducto(productoEliminar.id);

      // Remover inmediatamente de la tabla local
      setProductos((prev) => prev.filter((p) => p.id !== productoEliminar.id));

      setProductoEliminar(null);
      mostrarFeedback("exito", "Producto eliminado correctamente.");
    } catch (error) {
      console.error("Error al eliminar:", error);
      mostrarFeedback("error", "No se pudo eliminar el producto.");
    } finally {
      setEliminando(false);
    }
  };

  const termino = busqueda.trim().toLowerCase();
  const productosFiltrados = productos.filter((p) => {
    if (!termino) return true;
    return (
      p.nombre.toLowerCase().includes(termino) ||
      p.categoria.toLowerCase().includes(termino) ||
      (p.proveedor?.nombre || "").toLowerCase().includes(termino) ||
      (p.proveedor?.ciudad || "").toLowerCase().includes(termino)
    );
  });

  const obtenerEstadoStock = (stock: number) => {
    if (stock <= 0) return { clase: "badge-danger", etiqueta: "Agotado" };
    if (stock <= 5) return { clase: "badge-warning", etiqueta: "Stock bajo" };
    return { clase: "badge-success", etiqueta: "Disponible" };
  };

  if (cargando) {
    return <p>Cargando productos...</p>;
  }

  return (
    <section className="product-list">
      <div className="list-header">
        <div>
          <h2>Productos registrados</h2>
          <p className="list-subtitle">
            Mostrando {productosFiltrados.length} de {productos.length} productos
          </p>
        </div>

        <input
          type="search"
          className="search-input"
          placeholder="Buscar por nombre, categoría o proveedor..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {feedback && (
        <div className={`feedback-banner ${feedback.tipo}`}>
          <span>{feedback.texto}</span>
          <button
            type="button"
            className="banner-close"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar aviso"
          >
            ×
          </button>
        </div>
      )}

      {productosFiltrados.length === 0 ? (
        <p className="empty-state">
          {productos.length === 0
            ? "No hay productos registrados."
            : "No se encontraron productos que coincidan con tu búsqueda."}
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
                <th>Estado</th>
                <th>Proveedor</th>
                <th>Ciudad</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {productosFiltrados.map((producto) => {
                const estado = obtenerEstadoStock(Number(producto.stock || 0));
                return (
                  <tr key={producto.id}>
                    <td>{producto.nombre}</td>
                    <td>{producto.categoria}</td>
                    <td>${Number(producto.precio || 0).toFixed(2)}</td>
                    <td>{producto.stock}</td>
                    <td>
                      <span className={`stock-badge ${estado.clase}`}>
                        {estado.etiqueta}
                      </span>
                    </td>
                    <td>{producto.proveedor?.nombre}</td>
                    <td>{producto.proveedor?.ciudad}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          setProductoEditar({
                            id: producto.id || "",
                            nombre: producto.nombre,
                            categoria: producto.categoria,
                            precio: String(producto.precio ?? ""),
                            stock: String(producto.stock ?? ""),
                            proveedorNombre: producto.proveedor?.nombre || "",
                            proveedorCiudad: producto.proveedor?.ciudad || "",
                          })
                        }
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => setProductoEliminar(producto)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {productoEditar && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card edit-form">
            <h3>Editar producto</h3>

            <label>
              Nombre
              <input
                value={productoEditar.nombre}
                onChange={(e) =>
                  setProductoEditar({
                    ...productoEditar,
                    nombre: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Categoría
              <select
                value={productoEditar.categoria}
                onChange={(e) =>
                  setProductoEditar({
                    ...productoEditar,
                    categoria: e.target.value,
                  })
                }
              >
                {!CATEGORIAS.includes(
                  productoEditar.categoria as (typeof CATEGORIAS)[number]
                ) && (
                  <option value={productoEditar.categoria}>
                    {productoEditar.categoria}
                  </option>
                )}
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <div className="form-grid">
              <label>
                Precio ($)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productoEditar.precio}
                  onChange={(e) =>
                    setProductoEditar({
                      ...productoEditar,
                      precio: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Stock
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={productoEditar.stock}
                  onChange={(e) =>
                    setProductoEditar({
                      ...productoEditar,
                      stock: e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="form-grid">
              <label>
                Nombre del proveedor
                <input
                  value={productoEditar.proveedorNombre}
                  onChange={(e) =>
                    setProductoEditar({
                      ...productoEditar,
                      proveedorNombre: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Ciudad
                <input
                  value={productoEditar.proveedorCiudad}
                  onChange={(e) =>
                    setProductoEditar({
                      ...productoEditar,
                      proveedorCiudad: e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setProductoEditar(null)}
                disabled={guardando}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={guardarCambios}
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      {productoEliminar && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card confirm-modal">
            <h3>Eliminar producto</h3>
            <p>
              ¿Estás seguro de eliminar{" "}
              <strong>{productoEliminar.nombre}</strong>? Esta acción no se puede
              deshacer.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setProductoEliminar(null)}
                disabled={eliminando}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={confirmarEliminacion}
                disabled={eliminando}
              >
                {eliminando ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductList;
