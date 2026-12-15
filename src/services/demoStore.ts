import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import type { Product } from "./productService";

const STORAGE_KEY = "ministock_demo_productos_v1";
const TAMANO_PAGINA = 5;

const PRODUCTOS_INICIALES: Product[] = [
  {
    id: "demo-1",
    nombre: "Laptop Lenovo ThinkPad",
    categoria: "Tecnología",
    precio: 850,
    stock: 8,
    proveedor: { nombre: "TechDistribuidora", ciudad: "Quito" },
  },
  {
    id: "demo-2",
    nombre: "Webcam Logitech C920",
    categoria: "Tecnología",
    precio: 65,
    stock: 4,
    proveedor: { nombre: "Importadora Andes", ciudad: "Guayaquil" },
  },
  {
    id: "demo-3",
    nombre: "Auriculares Sony WH-1000",
    categoria: "Tecnología",
    precio: 220,
    stock: 15,
    proveedor: { nombre: "AudioPro", ciudad: "Quito" },
  },
  {
    id: "demo-4",
    nombre: "Monitor Samsung 24\"",
    categoria: "Tecnología",
    precio: 195,
    stock: 11,
    proveedor: { nombre: "TechDistribuidora", ciudad: "Quito" },
  },
  {
    id: "demo-5",
    nombre: "Teclado Mecánico RGB",
    categoria: "Accesorios",
    precio: 75,
    stock: 3,
    proveedor: { nombre: "Periféricos EC", ciudad: "Cuenca" },
  },
  {
    id: "demo-6",
    nombre: "Mouse Inalámbrico",
    categoria: "Accesorios",
    precio: 28,
    stock: 22,
    proveedor: { nombre: "Periféricos EC", ciudad: "Cuenca" },
  },
  {
    id: "demo-7",
    nombre: "Silla Ergonómica",
    categoria: "Oficina",
    precio: 145,
    stock: 6,
    proveedor: { nombre: "Muebles Centro", ciudad: "Quito" },
  },
  {
    id: "demo-8",
    nombre: "Escritorio Ejecutivo",
    categoria: "Oficina",
    precio: 240,
    stock: 2,
    proveedor: { nombre: "Muebles Centro", ciudad: "Quito" },
  },
  {
    id: "demo-9",
    nombre: "Lámpara LED Escritorio",
    categoria: "Hogar",
    precio: 32,
    stock: 0,
    proveedor: { nombre: "Iluminar", ciudad: "Guayaquil" },
  },
  {
    id: "demo-10",
    nombre: "Mochila Porta Laptop",
    categoria: "Accesorios",
    precio: 45,
    stock: 14,
    proveedor: { nombre: "Importadora Andes", ciudad: "Guayaquil" },
  },
  {
    id: "demo-11",
    nombre: "Impresora Multifunción",
    categoria: "Oficina",
    precio: 210,
    stock: 5,
    proveedor: { nombre: "TechDistribuidora", ciudad: "Quito" },
  },
  {
    id: "demo-12",
    nombre: "Router Wi-Fi 6",
    categoria: "Tecnología",
    precio: 95,
    stock: 9,
    proveedor: { nombre: "Redes Sur", ciudad: "Cuenca" },
  },
];

interface DemoCursor {
  __demoCursorNombre: string;
}

const suscriptores = new Set<() => void>();

const leerProductos = (): Product[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(PRODUCTOS_INICIALES));
      return [...PRODUCTOS_INICIALES];
    }
    return JSON.parse(raw) as Product[];
  } catch {
    return [...PRODUCTOS_INICIALES];
  }
};

const guardarProductos = (productos: Product[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));
  } catch {
    // Ignorar errores de cuota en navegadores restringidos
  }
  suscriptores.forEach((notificar) => notificar());
};

export const demoRegistrarProducto = async (producto: Product) => {
  const actuales = leerProductos();
  const nuevo: Product = {
    ...producto,
    id: `demo-${Date.now()}`,
  };
  guardarProductos([nuevo, ...actuales]);
  return { id: nuevo.id };
};

export const demoConsultarProductos = async (): Promise<Product[]> => {
  return leerProductos();
};

export const demoEditarProducto = async (id: string, producto: Product) => {
  const actuales = leerProductos();
  const actualizados = actuales.map((item) =>
    item.id === id ? { ...producto, id } : item
  );
  guardarProductos(actualizados);
};

export const demoEliminarProducto = async (id: string) => {
  const actuales = leerProductos();
  guardarProductos(actuales.filter((item) => item.id !== id));
};

export const demoFiltrarProductos = (
  categoria: string,
  soloConStock: boolean
): Product[] => {
  return leerProductos()
    .filter((p) => (categoria === "Todas" ? true : p.categoria === categoria))
    .filter((p) => (soloConStock ? Number(p.stock || 0) > 0 : true))
    .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0));
};

export const demoPaginarProductos = (
  ultimoDocumento?: QueryDocumentSnapshot<DocumentData>
) => {
  const ordenados = [...leerProductos()].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
  );

  const cursor = ultimoDocumento as unknown as DemoCursor | undefined;
  let inicio = 0;

  if (cursor?.__demoCursorNombre) {
    const idx = ordenados.findIndex(
      (p) =>
        p.nombre.localeCompare(cursor.__demoCursorNombre, "es", {
          sensitivity: "base",
        }) > 0
    );
    inicio = idx === -1 ? ordenados.length : idx;
  }

  const slice = ordenados.slice(inicio, inicio + TAMANO_PAGINA + 1);
  const hayMas = slice.length > TAMANO_PAGINA;
  const productos = hayMas ? slice.slice(0, TAMANO_PAGINA) : slice;
  const ultimo = productos[productos.length - 1];

  const ultimoVisible = ultimo
    ? ({
        __demoCursorNombre: ultimo.nombre,
      } as unknown as QueryDocumentSnapshot<DocumentData>)
    : undefined;

  return {
    productos,
    ultimoVisible,
    hayMas,
  };
};

export const demoSuscribir = (callback: () => void) => {
  suscriptores.add(callback);
  callback();
  return () => {
    suscriptores.delete(callback);
  };
};
