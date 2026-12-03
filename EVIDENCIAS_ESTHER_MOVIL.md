# Entregables de Esther Daza · Aplicación Móvil (EC4)
**Proyecto:** TourLocal Móvil (`tourlocalAppmovil`)  
**Integrante:** Esther Daza (`CrisDaz`)  
**API en Producción (Render + Supabase PostgreSQL):** `https://tourlocal.onrender.com`  
**Fecha de verificación en vivo:** 03/12/2026  

---

## 1. Módulos y Componentes Implementados (Módulo Esther)

| Archivo / Componente | Responsabilidad | Mejoras y compatibilidad EC4 (Render + Supabase) |
|:---|:---|:---|
| `src/screens/explore/ExploreScreen.js` | Pantalla principal de exploración | Buscador en vivo, filtros por categoría (`P01`), consumo de API con `useApi`, Pull-to-Refresh, estado de error con `Reintentar` y acceso al modal de servidor (`https://tourlocal.onrender.com`). |
| `src/screens/explore/PlaceDetailScreen.js` | Detalle completo de destino (`P02`) | Usa `getApiBaseUrlAsync()` para favoritos (`/api/guardados`), muestra correctamente el nombre del guía desde PostgreSQL (`guide.nombre`), formatea `"Gratis"` sin anteponer `"Bs"`, e integra el mapa nativo. |
| `src/screens/explore/SavedScreen.js` | Gestión de lugares guardados | Consulta `GET /api/guardados` y eliminación `DELETE /api/guardados/:id` usando `getApiBaseUrlAsync()` compatible con Render. |
| `src/components/destinations/DestinationMapCard.js` | **Funcionalidad Especial: Mapa con Librería** | Integrado con **`react-native-maps`** (`<MapView>`, `<Marker>`, `<Callout>`), gestos de zoom/pan, cambio entre vista estándar e híbrida/satelital, botón de recentrado y visor web OpenStreetMap. |
| `src/components/destinations/DestinoCard.js` | Tarjeta reutilizable de destino | Muestra imagen, categoría, calificación, reseñas y precio correctamente formateado (incluyendo `"Gratis"`). |
| `src/components/destinations/CategoryPill.js` | Píldora de filtro por categoría | Componente táctil reutilizable con estado activo/inactivo. |
| `src/hooks/useApi.js` | Hook centralizado de consumo HTTP | Resuelve dinámicamente la URL con `getApiBaseUrlAsync()`, maneja `loading`, `error`, `timeout` de 15s y cancelación segura con `AbortController`. |

---

## 2. Evidencias Reales Ejecutadas contra la API Publicada (`https://tourlocal.onrender.com`)

Pruebas ejecutadas en vivo contra el despliegue real en Render conectado a PostgreSQL (Supabase):

| ID | Prueba / Endpoint | Solicitud | Código HTTP | Resultado Obtenido (Real) | Estado |
|:---|:---|:---|:---:|:---|:---:|
| **HEALTH** | Estado de la API en Render | `GET https://tourlocal.onrender.com/api/health` | `200` | `{"status":"ok","message":"API de TourLocal funcionando"}` | ✓ |
| **AUTH** | Inicio de sesión válido (usuario de prueba) | `POST https://tourlocal.onrender.com/api/users/login` (`sofia.martinez@gmail.com`) | `200` | Retorna perfil de `Sofía Martínez` (`id: "1"`, ciudad `La Paz, Bolivia`) | ✓ |
| **AUTH-ERR** | Inicio de sesión con clave incorrecta | `POST https://tourlocal.onrender.com/api/users/login` | `401` | `{"error":"Correo o contraseña incorrectos"}` | ✓ |
| **P01** | Buscar destinos por categoría | `GET https://tourlocal.onrender.com/api/destinos?categoria=Parques` | `200` | Arreglo JSON con destinos de categoría `Parques` (iniciando por `id: "1"`, `Letrero "LA PAZ"`) | ✓ |
| **P02** | Visualizar detalle de destino | `GET https://tourlocal.onrender.com/api/destinos/1` | `200` | Objeto completo con `title: "Letrero \"LA PAZ\""`, `price: "Gratis"` y `guide: {"nombre":"Carlos Condori", ...}` | ✓ |
| **P07** | Consultar categoría inválida (`400`) | `GET https://tourlocal.onrender.com/api/destinos?categoria=Invalida` | `400` | `{"error":"Categoría no válida"}` | ✓ |
| **P08** | Consultar destino inexistente (`404`) | `GET https://tourlocal.onrender.com/api/destinos/999` | `404` | `{"error":"Destino no encontrado"}` | ✓ |
| **HORARIOS** | Consulta de horarios disponibles | `GET https://tourlocal.onrender.com/api/horarios` | `200` | Arreglo JSON de franjas (`10:00 AM`, `11:30 AM`, `03:00 PM`, etc.) con cupos | ✓ |
| **RESERVAS** | Consulta de historial de usuario | `GET https://tourlocal.onrender.com/api/reservas` (`X-User-Id: 1`) | `200` | Respuesta JSON correcta del historial persistido en PostgreSQL | ✓ |
| **GUARDADOS** | Consulta de destinos guardados | `GET https://tourlocal.onrender.com/api/guardados` (`X-User-Id: 1`) | `200` | Respuesta JSON correcta desde tabla `saved_places` en Supabase | ✓ |
| **P12** | Ubicación del destino en el mapa | `PlaceDetailScreen` → `DestinationMapCard` (`react-native-maps`) | UI OK | Mapa nativo renderizado con marcador en coordenadas de La Paz, Callout y controles de zoom/satélite | ✓ |

---

## 3. Mapa con Librería Oficial (`react-native-maps`)

* **Librería:** `react-native-maps` (`^1.29.11`).
* **Implementación en `src/components/destinations/DestinationMapCard.js`:**
  - Hooks (`useRef`, `useState`) declarados antes del retorno condicional para cumplir las reglas de React.
  - `<MapView>` nativo para Android/iOS con `<Marker>` y `<Callout>` personalizado.
  - Botón para alternar entre mapa estándar e híbrido/satelital (`standard` / `hybrid`) y botón para recentrar el mapa (`animateToRegion`).
  - `showsUserLocation={false}` para evitar alertas de permisos GPS no solicitados en Android.
  - Visor interactivo OpenStreetMap cuando la app corre en plataforma web.
