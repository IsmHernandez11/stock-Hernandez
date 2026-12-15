# 📦 MiniStock — Sistema de Inventario en Tiempo Real

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase_Firestore-13.4-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)

Aplicación web para la gestión de inventario de productos construida con **React + TypeScript + Vite** y conectada a **Cloud Firestore**. Implementa operaciones CRUD completas, consultas compuestas con índices en Firestore y sincronización automática en tiempo real mediante `onSnapshot()`.

---

## ✨ Funcionalidades principales

| Módulo | Descripción | Tecnología / Método Firestore |
| :--- | :--- | :--- |
| **Registro de productos** | Formulario validado para crear productos con datos anidados del proveedor y fecha de creación automática. | `addDoc()`, `serverTimestamp()` |
| **Gestión CRUD** | Listado, edición en línea y eliminación con confirmación de seguridad. | `updateDoc()`, `deleteDoc()` |
| **Consulta filtrada** | Búsqueda específica de productos de categoría **Tecnología** con `stock > 0`, ordenados ascendentemente por stock. | `query()`, `where()`, `orderBy()`, `getDocs()` |
| **Tiempo real** | Sincronización automática de la tabla principal ante cualquier cambio en la base de datos sin recargar la página. | `onSnapshot()` con limpieza en `useEffect` |

---

## 🗂️ Estructura del proyecto

```text
ministock/
├── src/
│   ├── components/
│   │   ├── ProductForm.tsx          # Formulario de registro de productos
│   │   ├── ProductList.tsx          # Tabla principal con escucha en tiempo real, edición y eliminación
│   │   └── ConsultarProductos.tsx   # Consulta filtrada de Tecnología con stock > 0
│   ├── services/
│   │   └── productService.ts        # Capa de servicios y operaciones con Firestore
│   ├── firebase.ts                  # Inicialización de Firebase App y Cloud Firestore
│   ├── App.tsx                      # Estructura principal del dashboard
│   ├── App.css                      # Estilos de la interfaz
│   └── main.tsx                     # Punto de entrada de React
├── index.html
├── package.json
└── vite.config.ts
```

---

## 🧱 Modelo de datos en Firestore

Los documentos se almacenan en la colección **`productos`** con la siguiente estructura:

```json
{
  "nombre": "Laptop Lenovo",
  "categoria": "Tecnología",
  "precio": 850.00,
  "stock": 12,
  "proveedor": {
    "nombre": "Distribuidora Central",
    "ciudad": "Quito"
  },
  "creadoEn": "Timestamp (serverTimestamp)"
}
```

> **Nota sobre índices:** La consulta de `ConsultarProductos` combina dos filtros (`categoria == "Tecnología"` y `stock > 0`) junto con `orderBy("stock", "asc")`, por lo que requiere un **índice compuesto** configurado en Firebase Firestore.

---

## 🔄 Flujo de sincronización en tiempo real

1. Al montarse `ProductList`, se ejecuta `escucharProductos()` dentro de `useEffect`.
2. `onSnapshot()` abre una suscripción activa sobre la colección `productos`.
3. Ante cualquier creación, edición o eliminación (desde la app o desde la consola de Firebase), Firestore envía el nuevo snapshot y React actualiza el estado automáticamente.
4. Al desmontarse el componente, se ejecuta `cancelarSuscripcion()` para liberar la conexión.

---

## 🚀 Instalación y ejecución local

### Requisitos previos
- **Node.js** (v18 o superior recomendado)
- **npm**
- Un proyecto configurado en **Firebase** con **Cloud Firestore** habilitado

### Pasos

1. **Clonar el repositorio**
   ```bash
   git clone <URL_DE_TU_REPOSITORIO>
   cd ministock
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar Firebase**
   Verifica tus credenciales en `src/firebase.ts` con la configuración de tu proyecto de Firebase.

4. **Iniciar el servidor de desarrollo**
   ```bash
   npm run dev
   ```
   Abre en tu navegador la URL que muestra la terminal (por defecto `http://localhost:5173`).

---

## 📜 Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo con Vite (HMR). |
| `npm run build` | Compila TypeScript (`tsc -b`) y genera el bundle de producción en `dist/`. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |
| `npm run preview` | Previsualiza localmente el build de producción. |
