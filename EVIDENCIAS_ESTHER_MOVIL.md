# Entregables de Esther Daza · Aplicación Móvil (EC4)
**Proyecto:** TourLocal Móvil (`tourlocalAppmovil`)  
**Integrante:** Esther Daza (`CrisDaz`)  
**Módulos a cargo:** Exploración de destinos, Detalle de lugar, Guardados y Funcionalidad Especial de Mapa con librería nativa.

---

## 1. Módulos y Componentes Implementados (Módulo Esther)

| Archivo / Componente | Responsabilidad | Características técnicas |
|:---|:---|:---|
| `src/screens/explore/ExploreScreen.js` | Pantalla principal de exploración | Buscador en vivo, selector de categorías (P01), consumo de API con `useApi`, Pull-to-Refresh y modal dinámico de configuración de IP. |
| `src/screens/explore/PlaceDetailScreen.js` | Detalle completo de destino | Hero image, información turística, guía asignado verificado, guardado en favoritos y contenedor de mapa interactivo (P02). |
| `src/screens/explore/SavedScreen.js` | Gestión de lugares guardados | Lista de favoritos sincronizada con el backend (`/api/guardados`). |
| `src/components/destinations/DestinationMapCard.js` | **Funcionalidad Especial: Mapa con Librería** | **Migrado a la librería nativa `react-native-maps`** (`<MapView>`, `<Marker>`, `<Callout>`), con gestos de zoom, controles de vista satelital/estándar y recentrado. |
| `src/components/destinations/CategoryPill.js` | Píldora de categoría | Componente táctil reutilizable para filtrado de destinos. |
| `src/components/destinations/DestinoCard.js` | Tarjeta de destino | Vista de catálogo con imagen, calificación, precio y ubicación. |

---

## 2. Mapa con Librería Oficial (`react-native-maps`)

Para cumplir la observación del docente de **no utilizar enlaces por coordenadas externas (Linking)** y utilizar una **librería de mapas nativa**, se implementó:

* **Librería integrada:** `react-native-maps` (~1.x).
* **Componente:** `<MapView>` interactivo embebido dentro de `PlaceDetailScreen.js`.
* **Capacidades interactivas:**
  1. **Gestos táctiles:** Soporte completo de pellizco para zoom (pinch-to-zoom) y desplazamiento (pan).
  2. **Marcador nativo (`<Marker>`):** Pin localizado en las coordenadas reales del destino con etiqueta de nombre.
  3. **Ventana de información (`<Callout>`):** Al pulsar el marcador se despliega un globo informativo con el nombre, ubicación y coordenadas precisas.
  4. **Control de capas:** Botón flotante para alternar entre vista estándar de mapa y vista satelital / híbrida (`mapType: 'standard' | 'hybrid'`).
  5. **Botón de recentrado:** Permite re-enfocar el destino seleccionado instantáneamente con animación suave.
  6. **Fallback para Web:** Si se ejecuta en navegador web (`Platform.OS === 'web'`), renderiza un visor interactivo OpenStreetMap para evitar caídas.

---

## 3. Pruebas Funcionales Asignadas a Esther en Móvil

| ID | Caso de Prueba | Pasos en la App Móvil | Resultado Esperado | Resultado Obtenido | Estado |
|:---|:---|:---|:---|:---|:---:|
| **P01** | Consultar destinos por categoría | En `ExploreScreen`, pulsar la píldora «Históricos» o «Parques» | La lista se filtra reactivamente mostrando solo los destinos de esa categoría | Filtro reactivo instantáneo; muestra Tiwanaku y Calle de las Brujas | **✓ Aprobada** |
| **P02** | Consultar detalle de destino | En el catálogo, pulsar sobre la tarjeta de «Letrero "LA PAZ"» | Se abre `PlaceDetailScreen` con fotos, precio, guía verificado y mapa | Carga completa del destino con guía oficial asignado y mapa interactivo | **✓ Aprobada** |
| **P07** | Validación de categoría / parámetro | Petición con categoría no contemplada | La interfaz gestiona el estado vacío o error sin cierres inesperados | Mensaje amigable «No se encontraron destinos disponibles en esta categoría» | **✓ Aprobada** |
| **P08** | Destino no existente | Consulta de ID de destino fuera de catálogo | La pantalla muestra estado controlado de error con botón para volver | Aviso «Error al cargar destino» sin pantalla rota | **✓ Aprobada** |
| **P12** | Ubicación en el Mapa con Librería | Entrar a detalle de destino y bajar a «Ubicación y Mapa» | Se renderiza el mapa nativo de `react-native-maps` con pin interactivo y controles | Mapa interactivo visible con zoom, marcador y cambio satelital funcionando | **✓ Aprobada** |

---

## 4. Respeto al Trabajo del Equipo

* Los módulos de autenticación y perfil (`LoginScreen`, `SignUpScreen`, `ProfileScreen`) pertenecen a **Valentina** y se mantuvieron intactos.
* Los módulos de calendario, horarios y calificación (`ScheduleScreen`, `SlotCard`, `RateExperienceScreen`, `RatingBar`) pertenecen a **Naomi** y se mantuvieron intactos.
* Los módulos de confirmación, historial y cancelación (`ConfirmReservationScreen`, `HistoryScreen`, `SuccessScreen`, `ReservationCard`) pertenecen a **Andrea** y se mantuvieron intactos.
* La configuración de compilación de APK (`app.json`, `eas.json`) pertenece a **Naomi**.
