import { FiDatabase, FiLayers, FiFilter, FiEdit2, FiTrash2 } from "react-icons/fi";
import { useEffect, useState } from "react";
import { eliminarProducto, obtenerProductos, obtenerProductosCategoria, type Producto } from "../services/productosServices";


//definicion interface
interface Props {
    onEditar: (Producto: Producto) => void;
}

function ProductoLista({ onEditar }: Props) {

    const [productos, setProductos] = useState<Producto[]>([]);

    const cargarProductos = async () => {
        try {
            const resultado = await obtenerProductos();
            setProductos(resultado);
        } catch (error) {
            console.error("Error al obtener productos:", error);
        }
    };

    // CARGAR PRODUCTOS AL INICIAR EL COMPONENTE     
    // OBTENER LISTA DE PRODUCTOS
    useEffect(() => {
        const cargarProductos = async () => {
            try {
                const resultado = await obtenerProductos();
                setProductos(resultado);
            } catch (error) {
                console.error("Error al obtener productos:", error);
            }
        };
        cargarProductos()
    }, []);

    // CONSULTAR PRODUCTOS POR CATEGORIA
    const manejarFiltrarCategoria = async () => {
        try {
            const resultado = await obtenerProductosCategoria();
            setProductos(resultado);
        } catch (error) {
            console.error("Error al consultar productos:", error);
        }
    };




    return (
        <div className="panel-card">
            <h2 className="panel-titulo">
                <span className="panel-icono"><FiDatabase /></span>
                Lista de Productos-Sin Sincronizacion
            </h2>

            <div className="barra-filtros">
                <button type="button" className="btn btn-filtro" onClick={() => cargarProductos()}>
                    <FiLayers /> Mostrar todos ({productos.length})
                </button>
                <button type="button" className="btn btn-filtro" onClick={manejarFiltrarCategoria}>
                    <FiFilter /> Filtrar Tecnología
                </button>
            </div>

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
                                        <button type="button" className="btn btn-accion btn-eliminar" onClick={() => eliminarProducto(producto.id)}>
                                            <FiTrash2 /> Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ProductoLista;
