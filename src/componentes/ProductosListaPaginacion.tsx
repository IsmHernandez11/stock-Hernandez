import { FiList, FiEdit2, FiTrash2, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useEffect, useState } from "react";
import { eliminarProducto, escucharProductosPaginados, TAMANIO_PAGINA, type Producto } from "../services/productosServices";
import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";


//definicion interface
interface Props {
    onEditar: (Producto: Producto) => void;
}

type Cursor = QueryDocumentSnapshot<DocumentData> | undefined;

function ProductoListaPaginacion({ onEditar }: Props) {

    const [productos, setProductos] = useState<Producto[]>([]);
    const [ultimoDocumento, setUltimoDocumento] = useState<Cursor>(undefined);
    const [cursores, setCursores] = useState<Cursor[]>([]);
    const [numeroPagina, setNumeroPagina] = useState(0);
    const [hayMas, setHayMas] = useState(true);

    // ESCUCHAR PRODUCTOS EN TIEMPO REAL
    useEffect(() => {

        const cursorActual = cursores[numeroPagina - 1];

        const unsubscribe = escucharProductosPaginados(
            (productos, cursor) => {

                setProductos(productos);
                setUltimoDocumento(cursor);

                setHayMas(productos.length === TAMANIO_PAGINA);

            },
            cursorActual,
            (error) => {
                console.error("Error:", error);
            }
        );

        // CANCELAR ESCUCHA ANTERIOR
        return () => unsubscribe();

    }, [numeroPagina, cursores]);


    // SIGUIENTE PÁGINA
    const siguientePagina = () => {

        if (!ultimoDocumento || !hayMas) return;
        setCursores([...cursores, ultimoDocumento]);
        setNumeroPagina(numeroPagina + 1);

    };


    // PÁGINA ANTERIOR
    const regresarPagina = () => {

        if (numeroPagina <= 1) return;
        setCursores(cursores.slice(0, -1));
        setNumeroPagina(numeroPagina - 1);

    };


    // MENEJAR ELIMINAR PRODUCTO
    const manejarEliminar = async (id: string) => {

        const confirmar = window.confirm(
            "¿Está seguro de eliminar este producto?"
        );

        if (!confirmar) return;

        try {

            await eliminarProducto(id);
            alert("Producto eliminado correctamente");
        } catch (error) {
            console.error("Error al eliminar:", error);
        }

    };



    return (
        <div className="panel-card">
            <h2 className="panel-titulo">
                <span className="panel-icono"><FiList /></span>
                Lista de productos con sincronizacion y paginacion
            </h2>

            {productos.length === 0 ? (
                <p className="estado-vacio">No existen productos que mostrar</p>
            ) : (
                <div className="tabla-wrapper">
                    <table className="tabla-futurista">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Proveedor</th>
                                <th>Ciudad</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productos.map((producto) => (
                                <tr key={producto.id}>
                                    <td>{producto.nombre}</td>
                                    <td>{producto.categoria}</td>
                                    <td className="celda-precio">{producto.precio.toFixed(2)}</td>
                                    <td className="celda-stock">{producto.stock}</td>
                                    <td>{producto.proveedor.nombre}</td>
                                    <td>{producto.proveedor.ciudad}</td>
                                    <td className="celda-acciones">
                                        <button type="button" className="btn btn-accion btn-editar" onClick={() => onEditar(producto)}>
                                            <FiEdit2 /> Editar
                                        </button>
                                        <button type="button" className="btn btn-accion btn-eliminar" onClick={() => manejarEliminar(producto.id)}>
                                            <FiTrash2 /> Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="paginacion-bar">
                <button type="button" className="btn" onClick={regresarPagina} disabled={numeroPagina <= 1}>
                    <FiChevronLeft /> Anterior
                </button>
                <span className="pagina-indicador">Página {numeroPagina}</span>
                <button type="button" className="btn" onClick={siguientePagina} disabled={!hayMas}>
                    Siguiente <FiChevronRight />
                </button>
            </div>
        </div>
    );
}

export default ProductoListaPaginacion;

