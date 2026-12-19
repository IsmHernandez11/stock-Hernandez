import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebase";

export interface Proveedor {
    nombre: string;
    ciudad: string;
}

export interface Producto {
    nombre: string;
    categoria: string;
    precio: number;
    stock: number;
    proveedor: Proveedor;
}

const productos: Producto[] = [
    { nombre: "Laptop Pro 14", categoria: "Tecnología", precio: 1250, stock: 8, proveedor: { nombre: "TecnoAndes", ciudad: "Quito" } },
    { nombre: "Mouse Inalámbrico", categoria: "Tecnología", precio: 25, stock: 35, proveedor: { nombre: "GlobalParts", ciudad: "Guayaquil" } },
    { nombre: "Teclado Mecánico", categoria: "Tecnología", precio: 85, stock: 15, proveedor: { nombre: "TecnoAndes", ciudad: "Quito" } },
    { nombre: "Monitor 27 Pulgadas", categoria: "Tecnología", precio: 310, stock: 6, proveedor: { nombre: "SurImport", ciudad: "Cuenca" } },
    { nombre: "Audífonos Bluetooth", categoria: "Tecnología", precio: 65, stock: 0, proveedor: { nombre: "GlobalParts", ciudad: "Guayaquil" } },

    { nombre: "Silla Ergonómica", categoria: "Oficina", precio: 220, stock: 10, proveedor: { nombre: "Muebles del Sur", ciudad: "Cuenca" } },
    { nombre: "Escritorio Elevable", categoria: "Oficina", precio: 450, stock: 4, proveedor: { nombre: "Muebles del Sur", ciudad: "Cuenca" } },
    { nombre: "Lámpara LED de Escritorio", categoria: "Oficina", precio: 32, stock: 22, proveedor: { nombre: "Luz y Hogar", ciudad: "Quito" } },
    { nombre: "Pizarra Acrílica", categoria: "Oficina", precio: 48, stock: 12, proveedor: { nombre: "Papelera Central", ciudad: "Ambato" } },
    { nombre: "Archivador Metálico", categoria: "Oficina", precio: 130, stock: 5, proveedor: { nombre: "Muebles del Sur", ciudad: "Cuenca" } },

    { nombre: "Cafetera Eléctrica", categoria: "Hogar", precio: 75, stock: 14, proveedor: { nombre: "Luz y Hogar", ciudad: "Quito" } },
    { nombre: "Licuadora de Alta Potencia", categoria: "Hogar", precio: 95, stock: 9, proveedor: { nombre: "GlobalParts", ciudad: "Guayaquil" } },
    { nombre: "Aspiradora Inalámbrica", categoria: "Hogar", precio: 180, stock: 3, proveedor: { nombre: "Luz y Hogar", ciudad: "Quito" } },
    { nombre: "Juego de Ollas Antiadherentes", categoria: "Hogar", precio: 110, stock: 11, proveedor: { nombre: "SurImport", ciudad: "Cuenca" } },
    { nombre: "Tostadora 2 Ranuras", categoria: "Hogar", precio: 38, stock: 0, proveedor: { nombre: "Luz y Hogar", ciudad: "Quito" } },

    { nombre: "Mochila Urbana 20L", categoria: "Accesorios", precio: 45, stock: 25, proveedor: { nombre: "AndinaTextil", ciudad: "Ambato" } },
    { nombre: "Botella Térmica 1L", categoria: "Accesorios", precio: 22, stock: 30, proveedor: { nombre: "AndinaTextil", ciudad: "Ambato" } },
    { nombre: "Agenda Ejecutiva", categoria: "Accesorios", precio: 16, stock: 40, proveedor: { nombre: "Papelera Central", ciudad: "Ambato" } },
    { nombre: "Cargador Portátil 20000mAh", categoria: "Accesorios", precio: 42, stock: 17, proveedor: { nombre: "TecnoAndes", ciudad: "Quito" } },
    { nombre: "Soporte Metálico para Laptop", categoria: "Accesorios", precio: 29, stock: 13, proveedor: { nombre: "GlobalParts", ciudad: "Guayaquil" } },
];

export const generarProductos = async () => {
    for (const producto of productos) {
        const referenciaProducto = await addDoc(collection(db, "productos"), producto);
        console.log("Producto registrado con id:", referenciaProducto.id);
    }
    console.log("20 productos generados exitosamente");
};

generarProductos();