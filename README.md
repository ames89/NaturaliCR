# NaturaliCR

Línea de tiempo interactiva con mapa de Costa Rica para estudiar para el examen de naturalización.

## Abrirla

No hay nada que instalar ni compilar. Desde esta carpeta:

```sh
python3 -m http.server 8000 -d public
```

Luego abre <http://localhost:8000>.

## Dónde se guardan los eventos

- En la página de claude.ai: en la base de datos de esa página.
- En cualquier otro lugar: en el navegador (`localStorage`). Las dos copias no se sincronizan.

## Publicación

Cloudflare publica la carpeta `public/` según `wrangler.jsonc`.

## Archivos

En `public/`:

| Archivo | Contenido |
| --- | --- |
| `index.html` | Estructura y estilos |
| `app.js` | Mapa, línea de tiempo, formulario y práctica |
| `catalogo.js` | Lugares conocidos y eventos sugeridos del resumen |
| `mapa.js` | Trazos del mapa (Natural Earth, dominio público) |
| `almacen-local.js` | Guardado en el navegador fuera de claude.ai |
