// Textos de la web en cada idioma (la web está en inglés por defecto)
const translations = {
  en: {
    nav_home: "Home",
    nav_top: "Top Rated",
    nav_fav: "Favorites",
    search_placeholder: "Search movies...",
    theme_title: "Change theme",

    hero_small: "Welcome to Cineverse",
    hero_title: "Find your next favorite movie",
    hero_text: "Explore what everyone is watching, browse by genre and save the movies you love to your own list.",
    hero_explore: "Explore movies",
    hero_featured: "Featured:",

    popular_title: "Popular right now",
    genres_title: "Browse by genre",
    top_title: "Top rated of all time",
    fav_title: "My favorites",
    search_title: "Results for",

    no_favorites: "You have no favorites yet.",
    no_results: "No movies found.",
    error_load: "Could not load movies. Check your API key.",
    error_genre: "Could not load this genre.",
    error_search: "Could not search right now.",

    overview: "Overview",
    cast: "Cast",
    no_overview: "No overview available.",
    no_cast: "No cast information.",
    min: "min",
    add_fav: "♥ Add to favorites",
    remove_fav: "Remove from favorites",
    trailer: "▶ Watch trailer",
    no_trailer: "No trailer available for this movie",
    open_youtube: "Open on YouTube",
    not_found: "Movie not found.",
    error_movie: "Could not load this movie.",
    no_image: "No image",

    footer_data: "Data from",
    footer_tmdb: "This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB."
  },

  es: {
    nav_home: "Inicio",
    nav_top: "Mejor valoradas",
    nav_fav: "Favoritas",
    search_placeholder: "Buscar películas...",
    theme_title: "Cambiar tema",

    hero_small: "Bienvenido a Cineverse",
    hero_title: "Encuentra tu próxima película favorita",
    hero_text: "Descubre lo que todo el mundo está viendo, explora por género y guarda las películas que te gustan en tu propia lista.",
    hero_explore: "Explorar películas",
    hero_featured: "Destacada:",

    popular_title: "Populares ahora mismo",
    genres_title: "Explorar por género",
    top_title: "Las mejor valoradas de la historia",
    fav_title: "Mis favoritas",
    search_title: "Resultados para",

    no_favorites: "Todavía no tienes favoritas.",
    no_results: "No se encontraron películas.",
    error_load: "No se pudieron cargar las películas. Revisa tu API key.",
    error_genre: "No se pudo cargar este género.",
    error_search: "No se pudo buscar ahora mismo.",

    overview: "Sinopsis",
    cast: "Reparto",
    no_overview: "No hay sinopsis disponible.",
    no_cast: "No hay información del reparto.",
    min: "min",
    add_fav: "♥ Añadir a favoritos",
    remove_fav: "Quitar de favoritos",
    trailer: "▶ Ver tráiler",
    no_trailer: "No hay tráiler disponible para esta película",
    open_youtube: "Abrir en YouTube",
    not_found: "Película no encontrada.",
    error_movie: "No se pudo cargar esta película.",
    no_image: "Sin imagen",

    footer_data: "Datos de",
    footer_tmdb: "Este sitio web utiliza TMDB y las APIs de TMDB, pero no está respaldado, certificado ni aprobado por TMDB."
  }
};

// ---------- Idioma ----------
function getLang() {
  try {
    return localStorage.getItem("lang") || "en";
  } catch (error) {
    return "en";
  }
}

function setLang(lang) {
  try {
    localStorage.setItem("lang", lang);
  } catch (error) {
    console.error(error);
  }
}

// Idioma que se le pide a la API de TMDB
function apiLang() {
  return getLang() === "es" ? "es-ES" : "en-US";
}

// Devuelve el texto en el idioma actual (si falta, usa el inglés)
function t(key) {
  const dictionary = translations[getLang()] || translations.en;
  return dictionary[key] || translations.en[key] || key;
}

// Traduce todo lo que tenga data-i18n en el HTML
function applyTranslations() {
  document.documentElement.lang = getLang();

  document.querySelectorAll("[data-i18n]").forEach(function (element) {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });

  document.querySelectorAll("[data-i18n-title]").forEach(function (element) {
    element.title = t(element.dataset.i18nTitle);
  });
}
