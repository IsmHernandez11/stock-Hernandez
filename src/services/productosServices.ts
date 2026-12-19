import { db } from "../firebase";
import { addDoc, collection, deleteDoc, doc, getDocs, limit, onSnapshot, orderBy, query, QueryDocumentSnapshot, startAfter, updateDoc, where, type DocumentData } from "firebase/firestore";

//FORMA /INTERFAZ DEFINIDA DE UN PRODUCTO
export interface Producto {
    id: string;
    nombre: string;
    categoria: string;
    precio: number;
    stock: number;
    proveedor: {
        nombre: string;
        ciudad: string;
    }
}

// CREAR PRODUCTO
export const crearProducto = async (producto: Omit<Producto, "id">) => {

    const docRef = await addDoc(collection(db, "productos"), producto);

    return docRef.id;
};

//OBTENER LISTA PRODCUTOS
export const obtenerProductos = async (): Promise<Producto[]> => {

    const referencia = await getDocs(collection(db, "productos"));

    const productos = referencia.docs.map((doc) => ({
        id: doc.id,
        ...doc.data() // realiza una copia de los campos
    })) as Producto[];

    return productos;
}


//MODIFICAR UN DOCUMENTO MEDIANTE ID
export const actualizarProducto = async (producto: Producto) => {

    const productoRef = doc(db, "productos", producto.id);

    await updateDoc(productoRef, {
        nombre: producto.nombre,
        precio: producto.precio,
        stock: producto.stock,
        categoria: producto.categoria,
        proveedor: {
            nombre: producto.proveedor.nombre,
            ciudad: producto.proveedor.ciudad
        }
    });
}


//ELIMINAR PRODCUTO MEDIANTE ID
export const eliminarProducto = async (id: string) => {
    const productoRef = doc(db, "productos", id);
    await deleteDoc(productoRef);
}



//OBTNER PRODUCTOS POR CATEGORIA // FORMA NORMAL
export const obtenerProductosCategoria = async (): Promise<Producto[]> => {
    const consulta = query(
        collection(db, "productos"),
        where("categoria", "==", "Tecnología"),
        where("stock", ">", 0),
        orderBy("stock", "asc")

    );

    const querySnapshot = await getDocs(consulta);

    const productos = querySnapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
    })) as Producto[];

    return productos;
}


// ESCUCHAR PRODUCTOS EN TIEMPO REAL
//METODO PARA LA APGINACION
export const  TAMANIO_PAGINA=5;
// ESCUCHAR PRODUCTOS PAGINADOS EN TIEMPO REAL
export const escucharProductosPaginados = (
    callback: (productos: Producto[], cursor: QueryDocumentSnapshot<DocumentData> | undefined ) => void,
    cursor?: QueryDocumentSnapshot<DocumentData>,
    onError?: (error: Error) => void
) => {

    let consultaArmada;

    if (cursor) {
        consultaArmada = query(
            collection(db, "productos"),
            orderBy("nombre", "asc"),
            startAfter(cursor),
            limit(TAMANIO_PAGINA)
        );
    } else {
        consultaArmada = query(
            collection(db, "productos"),
            orderBy("nombre", "asc"),
            limit(TAMANIO_PAGINA)
        );
    }

    return onSnapshot(
        consultaArmada,
        (querySnapshot) => {

            const productos = querySnapshot.docs.map((documento) => ({
                id: documento.id,
                ...documento.data()
            })) as Producto[];

            const ultimoDocumento =
                querySnapshot.docs[querySnapshot.docs.length - 1];

            callback(productos, ultimoDocumento);

        },
        (error) => {
            console.error("Error al escuchar productos:", error);
            onError?.(error);
        }
    );
};