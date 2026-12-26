# NaturaliCR

Línea de tiempo interactiva con mapa de Costa Rica para estudiar para el examen de naturalización.

## Abrirla

No hay nada que instalar ni compilar. Desde esta carpeta:

```sh
python3 -m http.server 8000 -d public
```

Luego abre <http://localhost:8000>.

## Dónde se guardan los eventos

- Al entrar con Google: en Firestore, con copia en el navegador. Cada persona ve solo los suyos.
- Sin entrar, o sin Firebase configurado: solo en el navegador (`localStorage`). Al entrar pasan a la cuenta.

## Configurar Firebase (una sola vez, plan gratuito Spark)

1. Crea un proyecto en <https://console.firebase.google.com> y agrega una app web.
2. En **Authentication**, activa el acceso con Google y agrega `ames89.github.io` a los dominios autorizados.
3. En **Firestore Database**, crea la base en modo producción, pega `firestore.rules` en la pestaña **Reglas** y publícalas.
4. Copia el objeto `firebaseConfig` de la app web en `public/firebase-config.js`.

## Publicación

Cada cambio en `main` publica `public/` en <https://ames89.github.io/NaturaliCR/> con `.github/workflows/pages.yml`. En **Settings > Pages**, el origen debe ser **GitHub Actions**.

## Archivos

En `public/`:

| Archivo | Contenido |
| --- | --- |
| `index.html` | Estructura y estilos |
| `app.js` | Mapa, línea de tiempo, formulario y práctica |
| `catalogo.js` | Lugares conocidos y eventos sugeridos del resumen |
| `mapa.js` | Trazos del mapa (Natural Earth, dominio público) |
| `almacen-local.js` | Guardado en el navegador, sin sesión |
| `nube.js` | Inicio de sesión y guardado en Firestore |
| `firebase-config.js` | Datos de tu proyecto de Firebase |
