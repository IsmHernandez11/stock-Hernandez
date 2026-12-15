import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  limit,
  startAfter,
  type QueryDocumentSnapshot,
  type DocumentData,
} from "firebase/firestore";

import { db } from "../firebase";
import {
  demoConsultarProductos,
  demoEditarProducto,
  demoEliminarProducto,
  demoFiltrarProductos,
  demoPaginarProductos,
  demoRegistrarProducto,
  demoSuscribir,
} from "./demoStore";

// MODO DEMO (sin conexión a Firebase, usando localStorage)
export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

// CATEGORÍAS DISPONIBLES
export const CATEGORIAS = [
  "Tecnología",
  "Oficina",
  "Hogar",
  "Accesorios",
  "Otros",
] as const;

// INTERFAZ DE PRODUCTOS
export interface Product {
  id?: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  proveedor: {
    nombre: string;
    ciudad: string;
  };
}

// COLECCIÓN DE FIRESTORE
const productosRef = collection(db, "productos");

// ACTIVIDAD 1: REGISTRAR PRODUCTO
export const registrarProducto = async (producto: Product) => {
  if (IS_DEMO_MODE) {
    return demoRegistrarProducto(producto);
  }

  return await addDoc(productosRef, {
    ...producto,
    creadoEn: serverTimestamp(),
  });
};

// ACTIVIDAD 2: CONSULTAR PRODUCTOS
export const consultarProductos = async (): Promise<Product[]> => {
  if (IS_DEMO_MODE) {
    return demoConsultarProductos();
  }

  const respuesta = await getDocs(productosRef);

  return respuesta.docs.map((documento) => ({
    ...documento.data(),
    id: documento.id,
  })) as Product[];
};

// ACTIVIDAD 2: EDITAR PRODUCTO
export const editarProducto = async (id: string, producto: Product) => {
  if (IS_DEMO_MODE) {
    return demoEditarProducto(id, producto);
  }

  const referencia = doc(db, "productos", id);

  return await updateDoc(referencia, {
    nombre: producto.nombre,
    categoria: producto.categoria,
    precio: producto.precio,
    stock: producto.stock,
    proveedor: producto.proveedor,
  });
};

// ACTIVIDAD 2: ELIMINAR PRODUCTO
export const eliminarProducto = async (id: string) => {
  if (IS_DEMO_MODE) {
    return demoEliminarProducto(id);
  }

  const referencia = doc(db, "productos", id);

  return await deleteDoc(referencia);
};

// ACTIVIDAD 3: CONSULTAR PRODUCTOS CON FILTRO (POR DEFECTO TECNOLOGÍA CON STOCK)
export const consultarProductosPorFiltro = async (
  categoria = "Tecnología",
  soloConStock = true
): Promise<Product[]> => {
  if (IS_DEMO_MODE) {
    return demoFiltrarProductos(categoria, soloConStock);
  }

  const restricciones = [];

  if (categoria !== "Todas") {
    restricciones.push(where("categoria", "==", categoria));
  }

  if (soloConStock) {
    restricciones.push(where("stock", ">", 0));
  }

  restricciones.push(orderBy("stock", "asc"));

  const consulta = query(productosRef, ...restricciones);
  const respuesta = await getDocs(consulta);

  return respuesta.docs.map((documento) => ({
    ...documento.data(),
    id: documento.id,
  })) as Product[];
};

export const consultarProductosTecnologia = async (): Promise<Product[]> => {
  return consultarProductosPorFiltro("Tecnología", true);
};

// ESCUCHAR CONSULTA EN TIEMPO REAL (onSnapshot)
export const escucharProductosPorFiltro = (
  categoria: string,
  soloConStock: boolean,
  callback: (productos: Product[]) => void,
  callbackError?: (error: Error) => void
) => {
  if (IS_DEMO_MODE) {
    return demoSuscribir(() => {
      callback(demoFiltrarProductos(categoria, soloConStock));
    });
  }

  const restricciones = [];

  if (categoria !== "Todas") {
    restricciones.push(where("categoria", "==", categoria));
  }

  if (soloConStock) {
    restricciones.push(where("stock", ">", 0));
  }

  restricciones.push(orderBy("stock", "asc"));

  const consulta = query(productosRef, ...restricciones);

  return onSnapshot(
    consulta,
    (snapshot) => {
      const productos = snapshot.docs.map((documento) => ({
        ...documento.data(),
        id: documento.id,
      })) as Product[];
      callback(productos);
    },
    (error) => {
      console.error("Error al escuchar consulta:", error);
      callbackError?.(error);
    }
  );
};

// ACTIVIDAD 4: ESCUCHAR CAMBIOS EN TIEMPO REAL
export const escucharProductos = (
  callback: (productos: Product[]) => void,
  callbackError?: (error: Error) => void
) => {
  if (IS_DEMO_MODE) {
    return demoSuscribir(() => {
      void demoConsultarProductos().then(callback);
    });
  }

  console.log("Iniciando escucha en tiempo real...");

  const cancelarSuscripcion = onSnapshot(
    productosRef,
    (snapshot) => {
      const productos = snapshot.docs.map((documento) => ({
        ...documento.data(),
        id: documento.id,
      })) as Product[];

      console.log("Cambios recibidos de Firebase:", productos);

      callback(productos);
    },
    (error) => {
      console.error("Error al escuchar productos:", error);
      callbackError?.(error);
    }
  );

  return cancelarSuscripcion;
};

// ACTIVIDAD 5: CONSULTAR PRODUCTOS PAGINADOS
const TAMANO_PAGINA = 5;

export const consultarProductosPaginados = async (
  ultimoDocumento?: QueryDocumentSnapshot<DocumentData>
) => {
  if (IS_DEMO_MODE) {
    return demoPaginarProductos(ultimoDocumento);
  }

  const consulta = ultimoDocumento
    ? query(
        productosRef,
        orderBy("nombre", "asc"),
        startAfter(ultimoDocumento),
        limit(TAMANO_PAGINA + 1)
      )
    : query(
        productosRef,
        orderBy("nombre", "asc"),
        limit(TAMANO_PAGINA + 1)
      );

  const respuesta = await getDocs(consulta);
  const hayMas = respuesta.docs.length > TAMANO_PAGINA;
  const docsPagina = hayMas
    ? respuesta.docs.slice(0, TAMANO_PAGINA)
    : respuesta.docs;

  const productos = docsPagina.map((documento) => ({
    ...documento.data(),
    id: documento.id,
  })) as Product[];

  const ultimoVisible =
    docsPagina.length > 0 ? docsPagina[docsPagina.length - 1] : undefined;

  return {
    productos,
    ultimoVisible,
    hayMas,
  };
};

// ESCUCHAR PRODUCTOS PAGINADOS EN TIEMPO REAL (onSnapshot)
export const escucharProductosPaginados = (
  ultimoDocumento: QueryDocumentSnapshot<DocumentData> | undefined,
  callback: (resultado: {
    productos: Product[];
    ultimoVisible: QueryDocumentSnapshot<DocumentData> | undefined;
    hayMas: boolean;
  }) => void,
  callbackError?: (error: Error) => void
) => {
  if (IS_DEMO_MODE) {
    return demoSuscribir(() => {
      callback(demoPaginarProductos(ultimoDocumento));
    });
  }

  const consulta = ultimoDocumento
    ? query(
        productosRef,
        orderBy("nombre", "asc"),
        startAfter(ultimoDocumento),
        limit(TAMANO_PAGINA + 1)
      )
    : query(
        productosRef,
        orderBy("nombre", "asc"),
        limit(TAMANO_PAGINA + 1)
      );

  return onSnapshot(
    consulta,
    (respuesta) => {
      const hayMas = respuesta.docs.length > TAMANO_PAGINA;
      const docsPagina = hayMas
        ? respuesta.docs.slice(0, TAMANO_PAGINA)
        : respuesta.docs;

      const productos = docsPagina.map((documento) => ({
        ...documento.data(),
        id: documento.id,
      })) as Product[];

      const ultimoVisible =
        docsPagina.length > 0 ? docsPagina[docsPagina.length - 1] : undefined;

      callback({
        productos,
        ultimoVisible,
        hayMas,
      });
    },
    (error) => {
      console.error("Error al escuchar paginación:", error);
      callbackError?.(error);
    }
  );
};
