import { FiPlusCircle, FiSave, FiTruck, FiTag, FiDollarSign, FiLayers, FiMapPin, FiBox } from "react-icons/fi";
import { useState } from "react";
import { actualizarProducto, crearProducto, type Producto } from "../services/productosServices";


interface Props {
    productoEditar: Producto | null;
    onGuardado: () => void;
}
function ProductoForm({ productoEditar, onGuardado }: Props) {

    // VARIABLES DE ESTADO
    const [nombre, setNombre] = useState(productoEditar?.nombre ?? "");
    const [categoria, setCategoria] = useState(productoEditar?.categoria ?? "");
    const [precio, setPrecio] = useState(productoEditar?.precio.toString() ?? "");
    const [stock, setStock] = useState(productoEditar?.stock.toString() ?? "");
    const [proveedorNombre, setProveedorNombre] = useState(productoEditar?.proveedor.nombre ?? "");
    const [proveedorCiudad, setProveedorCiudad] = useState(productoEditar?.proveedor.ciudad ?? "");


    //MANEJAR SUBMIT // GUARDAR PRUDUCTO // EDITAR PRODUCTO
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validarCampos()) {
            return;
        }
        try {


            if (productoEditar) {
                const modificarProducto = {
                    id: productoEditar.id,
                    nombre,
                    categoria,
                    precio: Number(precio),
                    stock: Number(stock),
                    proveedor: {
                        nombre: proveedorNombre,
                        ciudad: proveedorCiudad
                    }
                };
                await actualizarProducto(modificarProducto);
                alert("Producto modificado con ID: " + productoEditar.id);

            } else {
                const nuevoProducto = {
                    nombre,
                    categoria,
                    precio: Number(precio),
                    stock: Number(stock),
                    proveedor: {
                        nombre: proveedorNombre,
                        ciudad: proveedorCiudad
                    }
                };

                const id = await crearProducto(nuevoProducto);
                alert("Producto registrado. ID: " + id);
            }

            limpiar();
            onGuardado();


        } catch (error) {

            console.error("Error: ", error);

        }
    };

    //

    //FUNCION LIMPIAR CAMPOS
    function limpiar() {
        // Limpiar formulario
        setNombre("");
        setCategoria("");
        setPrecio("");
        setStock("");
        setProveedorNombre("");
        setProveedorCiudad("");
    };

    // FUNCION VALIDAR CAMPOS
    function validarCampos(): boolean {

        if (
            !nombre.trim() ||
            !categoria.trim() ||
            !precio.trim() ||
            !stock.trim() ||
            !proveedorNombre.trim() ||
            !proveedorCiudad.trim()
        ) {
            alert("Todos los campos son obligatorios");
            return false;
        }

        return true;
    }



    return (
        <form onSubmit={handleSubmit} className="panel-card form-grid">
            <h2 className="panel-titulo">
                <span className="panel-icono">
                    {productoEditar ? <FiSave /> : <FiPlusCircle />}
                </span>
                {productoEditar ? "Actualizar Producto" : "Registrar Producto"}
            </h2>

            <div className="campo-grupo">
                <label><FiBox /> Nombre:</label>
                <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                />
            </div>

            <div className="campo-grupo">
                <label><FiTag /> Categoría:</label>
                <input
                    type="text"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                />
            </div>

            <div className="campo-grupo">
                <label><FiDollarSign /> Precio:</label>
                <input
                    type="number"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                />
            </div>

            <div className="campo-grupo">
                <label><FiLayers /> Stock:</label>
                <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                />
            </div>

            <h3 className="subtitulo-seccion">
                <FiTruck /> Datos del proveedor
            </h3>

            <div className="campo-grupo">
                <label><FiTruck /> Nombre del proveedor:</label>
                <input
                    type="text"
                    value={proveedorNombre}
                    onChange={(e) => setProveedorNombre(e.target.value)}
                />
            </div>

            <div className="campo-grupo">
                <label><FiMapPin /> Ciudad:</label>
                <input
                    type="text"
                    value={proveedorCiudad}
                    onChange={(e) => setProveedorCiudad(e.target.value)}
                />
            </div>

            <button type="submit" className="btn btn-primario boton">
                {productoEditar ? <FiSave /> : <FiPlusCircle />}
                {productoEditar ? "Actualizar" : "Registrar"}
            </button>
        </form>
    );
};

export default ProductoForm;
