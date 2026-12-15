
import { useState, type FormEvent, type ChangeEvent } from "react";
import {
  CATEGORIAS,
  registrarProducto,
  type Product,
} from "../services/productService";

const ProductForm = () => {
  const [form, setForm] = useState({
    nombre: "",
    categoria: "Tecnología",
    precio: "",
    stock: "",
    proveedorNombre: "",
    proveedorCiudad: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const actualizar = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setMensaje("");

    if (!form.nombre.trim()) {
      setMensaje("El nombre del producto es obligatorio.");
      return;
    }

    if (
      form.precio === "" ||
      Number(form.precio) < 0 ||
      form.stock === "" ||
      Number(form.stock) < 0
    ) {
      setMensaje("El precio y el stock deben ser números no negativos.");
      return;
    }

    if (
      !form.proveedorNombre.trim() ||
      !form.proveedorCiudad.trim()
    ) {
      setMensaje("Completa los datos del proveedor.");
      return;
    }

    const producto: Product = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      precio: Number(form.precio),
      stock: Number(form.stock),
      proveedor: {
        nombre: form.proveedorNombre.trim(),
        ciudad: form.proveedorCiudad.trim(),
      },
    };

    try {
      setGuardando(true);
      await registrarProducto(producto);
      setMensaje("¡Producto registrado correctamente!");

      setForm({
        nombre: "",
        categoria: "Tecnología",
        precio: "",
        stock: "",
        proveedorNombre: "",
        proveedorCiudad: "",
      });
    } catch (error) {
      console.error("Error al registrar producto:", error);
      setMensaje("No se pudo guardar el producto en Firestore.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={guardar} className="product-form">
      <h2>Registrar producto</h2>

      <label>Nombre del producto</label>
      <input
        name="nombre"
        value={form.nombre}
        onChange={actualizar}
        placeholder="Ej. Laptop Lenovo"
      />

      <label>Categoría</label>
      <select
        name="categoria"
        value={form.categoria}
        onChange={actualizar}
      >
        {CATEGORIAS.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <div className="form-grid">
        <div>
          <label>Precio ($)</label>
          <input
            name="precio"
            type="number"
            min="0"
            step="0.01"
            value={form.precio}
            onChange={actualizar}
            placeholder="0.00"
          />
        </div>

        <div>
          <label>Stock</label>
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={actualizar}
            placeholder="0"
          />
        </div>
      </div>

      <h3>Información del proveedor</h3>

      <label>Nombre del proveedor</label>
      <input
        name="proveedorNombre"
        value={form.proveedorNombre}
        onChange={actualizar}
        placeholder="Distribuidora Central"
      />

      <label>Ciudad</label>
      <input
        name="proveedorCiudad"
        value={form.proveedorCiudad}
        onChange={actualizar}
        placeholder="Quito"
      />

      {mensaje && <p className="form-message">{mensaje}</p>}

      <button type="submit" disabled={guardando}>
        {guardando ? "Guardando..." : "Guardar producto"}
      </button>
    </form>
  );
};

export default ProductForm;
