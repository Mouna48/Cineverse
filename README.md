# Cineverse

Web de películas hecha con **HTML, CSS y JavaScript puro** (sin frameworks). Permite descubrir películas del momento, explorarlas por género, buscarlas por título, ver su tráiler y guardar las favoritas.

**Demo:** https://mouna48.github.io/Cineverse/

## Funcionalidades

- Portada con las películas más populares del momento.
- Listados de películas **populares** y **mejor valoradas**, con datos en tiempo real.
- **Filtro por géneros** y **búsqueda** por título.
- Página de **detalle**: sinopsis, reparto, valoración, duración y tráiler.
- **Favoritos** guardados en el navegador (`localStorage`).
- Web en **inglés y español** (si una sinopsis no está traducida, se muestra en inglés).
- **Modo oscuro y claro**, recordando la elección del usuario.
- Diseño **responsive**: móvil, tablet y escritorio.

## Tecnologías

HTML5 · CSS3 (variables, grid, flexbox, animaciones) · JavaScript ES6 (`fetch`, `async/await`, `localStorage`) · API de TMDB · GitHub Pages

## Qué he practicado

- Consumo de una API REST con `fetch` y gestión de errores.
- Cambio entre vistas sin recargar la página, usando parámetros en la URL.
- Sistema de traducción propio, sin librerías.
- Temas claro y oscuro con variables CSS.
- Código separado en archivos según su responsabilidad.

## Estructura

```
index.html     Página principal
detalle.html   Detalle de una película
style.css      Estilos
config.js      Configuración de la API
common.js      Funciones compartidas (API, favoritos, cabecera)
main.js        Lógica de la página principal
detalle.js     Lógica de la página de detalle
i18n.js        Traducciones EN / ES
```

## Uso de la API de TMDB

Los datos y las imágenes provienen de la API gratuita de TMDB (The Movie Database), utilizada con fines educativos y sin ánimo de lucro. La clave incluida en `config.js` es gratuita y de uso personal: en una web sin servidor como esta, cualquier clave queda visible en el navegador. Si lo ejecutas en local, puedes sustituirla por la tuya.

## Autora

Mouna zebbouj· GitHub: [@Mouna48](https://github.com/Mouna48)

---

