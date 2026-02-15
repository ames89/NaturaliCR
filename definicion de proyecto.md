# Chat Conversation

Note: _This is purely the output of the chat conversation and does not contain any raw data, codebase snippets, etc. used to generate the output._

### User Input

Actúa como un experto Desarrollador Web Senior especializado en Astro y Supabase.
Quiero crear un proyecto educativo llamado "NaturaCR" para estudiar para el examen de naturalización de Costa Rica. El proyecto debe ser moderno, rápido e interactivo.
Stack Tecnológico:
Frontend: Astro (última versión) + TailwindCSS.
Librerías UI: framer-motion (para animaciones suaves), lucide-react (iconos).
Backend: Supabase (Base de datos y Auth).
Mapa: Un componente SVG interactivo de Costa Rica (nivel provincias).
Requisitos de Diseño:
Estilo "App Educativa Moderna": Limpio, tarjetas con bordes redondeados (rounded-xl), sombras suaves, tipografía sans-serif legible (ej. Inter o Poppins).
Paleta de colores inspirada en la naturaleza de CR (Verdes bosque, Azules marinos, Cremas suaves).
Estructura del Proyecto:
Necesito que generes el código para las siguientes secciones. Por favor, sé explicativo.

1. Configuración de Supabase:
   Ya he creado dos tablas en mi base de datos: timeline_events y provinces.
   timeline_events tiene: title, start_year, end_year, category, description, achievements (array de texto), image_url.
   provinces tiene: name, limits_text, cantons_list (array de texto), image_url.
   Por favor, provee el código para el cliente de Supabase en Astro (src/lib/supabase.js).
2. Componente: Mapa Interactivo (SVG):
   Crea un componente .astro o .jsx que renderice un mapa SVG de Costa Rica dividido por las 7 provincias.
   Al hacer hover sobre una provincia, debe resaltar (cambio de color).
   Al hacer click en una provincia, debe mostrar un modal o un panel lateral con la información traída de la base de datos (Límites, Lista de Cantones, etc.).
3. Componente: Línea de Tiempo (Timeline):
   Debe mostrar los eventos ordenados cronológicamente (start_year).
   Diseño: Una línea vertical central. A la izquierda/derecha salen tarjetas con la foto del presidente/hito y sus logros.
   Usa framer-motion para que los elementos aparezcan (fade-in) conforme hago scroll hacia abajo.
   Importante: Debe renderizar la lista de "Logros" (achievements) como <ul> con bullets, ya que es información clave para el examen.
4. Área de Administración (CRUD):
   Ruta: /admin.
   Protección: Si no estoy logueado, redirigir a /login.
   Quiero un formulario simple para Agregar/Editar eventos históricos.
   Input para Título, Años, Descripción.
   Un campo dinámico para agregar múltiples "Logros" (puntos clave del mandato).
   Input file para subir imagen a Supabase Storage.
   Quiero otro formulario para editar la información de las provincias (texto de límites y lista de cantones).
   Instrucciones adicionales:
   Usa Astro Actions (si es posible en la versión actual) o API Endpoints para manejar el envío de formularios del admin.
   Prioriza la legibilidad del código para que yo pueda entenderlo y mantenerlo.
   Empieza dándome la estructura de carpetas recomendada y la configuración del cliente de Supabase.

### User Input

### Planner Response

¡Listo! He creado la estructura completa de tu proyecto **NaturaCR**. He configurado Astro con React, TailwindCSS y Supabase, e implementado los componentes clave con un diseño moderno y animaciones suaves.

### 📂 Estructura del Proyecto Generada

- **[src/lib/supabase.ts](cci:7://file:///Users/angelechavarria/Documents/personal/NaturaliCR/src/lib/supabase.ts:0:0-0:0)**: Cliente de Supabase listo para usar.
- **`src/components/`**:
  - `InteractiveMap.tsx`: Mapa SVG interactivo (base).
  - `ProvinceDashboard.tsx`: Panel que conecta el mapa con la información de la base de datos.
  - `Timeline.tsx`: Línea de tiempo animada con Framer Motion.
- **`src/pages/`**:
  - `index.astro`: Página principal (Landing) con SSR.
  - `admin.astro`: Panel de administración protegido (CRUD para eventos y provincias).
  - `login.astro`: Comprobación de acceso.
- **`src/layouts/Layout.astro`**: Diseño base con tipografía moderna.

### 🚀 Pasos para Iniciar

1.  **Crea un archivo `.env`** en la raíz del proyecto y agrega tus claves de Supabase:

    ```env
    PUBLIC_SUPABASE_URL=tu_url_de_supabase
    PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima
    ```

2.  **Configura tu Supabase Storage**:
    - Crea un nuevo bucket público llamado **`images`**.
    - Crea una carpeta dentro llamada `timeline` (opcional, el código lo maneja).
    - Asegúrate de agregar una política (Policy) de almacenamiento que permita subir archivos a usuarios autenticados.

3.  **Configura las Políticas RLS (Row Level Security)** en tu base de datos:
    - **Lectura (`SELECT`)**: Pública (permitir a `anon`) para ambas tablas (`timeline_events` y `provinces`), así la página principal puede mostrar los datos.
    - **Escritura (`INSERT`, `UPDATE`)**: Solo autenticados (permitir a `authenticated` role), para que solo tú puedas editar desde el `/admin`.

4.  **Ejecuta el proyecto**:
    ```bash
    npm run dev
    ```

### 💡 Notas Importantes

- **Mapa SVG**: En `src/components/InteractiveMap.tsx`, he dejado **placeholders** en los `paths` del SVG. Necesitas buscar un SVG real de las provincias de Costa Rica (puedes encontrarlo gratis en _SimpleMaps_ o _Wikimedia_) y reemplazar las coordenadas `d="..."` para cada provincia.
- **Autenticación**: El panel de administración utiliza autenticación **Client-Side** para garantizar compatibilidad inmediata con las políticas de seguridad de Supabase sin necesidad de configurar cookies complejas en el servidor.
- **Diseño**: He utilizado una paleta de colores inspirada en la naturaleza (Verdes bosque, Azules profundos y tonos crema) junto con `framer-motion` para que los elementos aparezcan elegantemente al hacer scroll.

¡Tu proyecto está listo para empezar a poblarse de contenido histórico! 🇨🇷
