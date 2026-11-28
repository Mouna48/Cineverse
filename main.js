const BACKDROP_URL = "https://image.tmdb.org/t/p/w1280";

const popularContainer = document.getElementById("popular");
const genresContainer = document.getElementById("genres");
const genreMoviesContainer = document.getElementById("genre-movies");
const topContainer = document.getElementById("top-movies");
const favoritesContainer = document.getElementById("favorites");
const searchContainer = document.getElementById("search-results");
const searchTitle = document.getElementById("search-title");
const searchInput = document.getElementById("search-input");

const views = {
  home: document.getElementById("view-home"),
  top: document.getElementById("view-top"),
  favorites: document.getElementById("view-favorites"),
  search: document.getElementById("view-search")
};

const hero = document.getElementById("hero");
const heroBg = document.getElementById("hero-bg");
const heroTitle = document.getElementById("hero-title");
const heroLink = document.getElementById("hero-link");

let selectedGenre = null;
let heroMovies = [];
let heroIndex = 0;
let currentView = "home";

// ---------- Crear una tarjeta ----------
function createCard(movie, index) {
  const card = document.createElement("div");
  card.className = "card";
  // Cada tarjeta aparece un poco después que la anterior
  card.style.animationDelay = index * 50 + "ms";

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "N/A";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "-";
  const title = escapeHtml(movie.title);

  card.innerHTML = `
    <a href="detalle.html?id=${movie.id}">
      <img src="${posterUrl(movie.poster_path)}" alt="${title}">
      <div class="card-info">
        <h3 class="card-title">${title}</h3>
        <p class="card-meta">${year} · <span class="rating">★ ${rating}</span></p>
      </div>
    </a>
    <button class="fav-btn ${isFavorite(movie.id) ? "active" : ""}">♥</button>
  `;

  // Botón de favoritos
  const favBtn = card.querySelector(".fav-btn");
  favBtn.addEventListener("click", function () {
    toggleFavorite(movie);
    favBtn.classList.toggle("active");

    // Si estamos en favoritos, la tarjeta desaparece al quitarla
    if (currentView === "favorites") {
      renderFavorites();
    }
  });

  return card;
}

function renderMovies(movies, container) {
  container.innerHTML = "";
  movies.forEach(function (movie, index) {
    container.appendChild(createCard(movie, index));
  });
}

// ---------- Portada (hero) ----------
function startHero(movies) {
  // Solo las películas que tienen imagen de fondo
  heroMovies = movies
    .filter(function (movie) {
      return movie.backdrop_path;
    })
    .slice(0, 5);

  if (heroMovies.length === 0) {
    return;
  }

  showHeroMovie(0);

  // Cambia de película cada 7 segundos
  setInterval(function () {
    heroIndex = (heroIndex + 1) % heroMovies.length;
    showHeroMovie(heroIndex);
  }, 7000);
}

function showHeroMovie(index) {
  const movie = heroMovies[index];

  // Primero se desvanece, luego se cambia la foto y vuelve a aparecer
  heroBg.style.opacity = 0;

  setTimeout(function () {
    heroBg.style.backgroundImage = `url(${BACKDROP_URL + movie.backdrop_path})`;
    heroBg.style.opacity = 1;
    heroTitle.textContent = movie.title;
    heroLink.href = "detalle.html?id=" + movie.id;
  }, 600);
}

// ---------- Populares ----------
async function loadPopular() {
  try {
    const data = await fetchFromApi("/movie/popular");
    renderMovies(data.results, popularContainer);

    // La portada solo se arranca la primera vez
    if (heroMovies.length === 0) {
      startHero(data.results);
    }
  } catch (error) {
    showMessage(t("error_load"));
    console.error(error);
  }
}

// ---------- Mejor valoradas ----------
async function loadTopRated() {
  try {
    const data = await fetchFromApi("/movie/top_rated");
    renderMovies(data.results, topContainer);
  } catch (error) {
    showMessage(t("error_load"));
    console.error(error);
  }
}

// ---------- Búsqueda ----------
async function runSearch(term) {
  searchTitle.textContent = t("search_title") + " “" + term + "”";
  searchInput.value = term;
  searchContainer.innerHTML = "";

  try {
    const data = await fetchFromApi("/search/movie", "&query=" + encodeURIComponent(term));

    if (data.results.length === 0) {
      searchContainer.innerHTML = `<p class="message">${t("no_results")}</p>`;
      return;
    }

    renderMovies(data.results, searchContainer);
  } catch (error) {
    showMessage(t("error_search"));
    console.error(error);
  }
}

// index.html llama a esta función desde la barra de búsqueda (common.js)
window.handleSearch = function (term) {
  showView("search", term);
  window.scrollTo(0, 0);
};

// ---------- Géneros ----------
async function loadGenres() {
  try {
    const data = await fetchFromApi("/genre/movie/list");

    data.genres.forEach(function (genre) {
      const btn = document.createElement("button");
      btn.className = "genre-btn";
      btn.textContent = genre.name;

      btn.addEventListener("click", function () {
        selectGenre(genre.id, btn);
      });

      genresContainer.appendChild(btn);
    });
  } catch (error) {
    console.error(error);
  }
}

async function selectGenre(genreId, button) {
  // Si pulsas el mismo género otra vez, se quita el filtro
  if (selectedGenre === genreId) {
    resetGenre();
    return;
  }

  selectedGenre = genreId;

  document.querySelectorAll(".genre-btn").forEach(function (b) {
    b.classList.remove("active");
  });
  button.classList.add("active");

  try {
    const data = await fetchFromApi(
      "/discover/movie",
      `&with_genres=${genreId}&sort_by=popularity.desc`
    );
    renderMovies(data.results, genreMoviesContainer);
  } catch (error) {
    showMessage(t("error_genre"));
    console.error(error);
  }
}

function resetGenre() {
  selectedGenre = null;
  genreMoviesContainer.innerHTML = "";
  document.querySelectorAll(".genre-btn").forEach(function (b) {
    b.classList.remove("active");
  });
}

// ---------- Favoritos ----------
function renderFavorites() {
  const favorites = getFavorites();
  favoritesContainer.innerHTML = "";

  if (favorites.length === 0) {
    favoritesContainer.innerHTML = `<p class="message">${t("no_favorites")}</p>`;
    return;
  }

  renderMovies(favorites, favoritesContainer);
}

// ---------- Cambiar de vista ----------
function showView(name, term) {
  currentView = name;
  hideMessage();

  // Mostrar solo la vista elegida (la portada solo va con el inicio)
  Object.keys(views).forEach(function (key) {
    views[key].classList.toggle("hidden", key !== name);
  });
  hero.classList.toggle("hidden", name !== "home");

  // Marcar el botón activo del menú
  document.querySelectorAll("[data-view]").forEach(function (link) {
    link.classList.toggle("active", link.dataset.view === name);
  });
  updateNavPill();

  // Cargar el contenido de cada vista
  if (name === "home") {
    resetGenre();
    loadPopular();
  } else if (name === "top") {
    loadTopRated();
  } else if (name === "favorites") {
    renderFavorites();
  } else if (name === "search") {
    runSearch(term);
  }

  // Guardar la vista en la URL (así no se pierde al cambiar de idioma)
  let url = "index.html";
  if (name === "search") {
    url += "?search=" + encodeURIComponent(term);
  } else if (name !== "home") {
    url += "?view=" + name;
  }
  history.replaceState(null, "", url);
}

// Los botones del menú no recargan la página
document.querySelectorAll("[data-view]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();
    showView(link.dataset.view);
    window.scrollTo(0, 0);
  });
});

// ---------- Inicio ----------
loadGenres();

const urlParams = new URLSearchParams(window.location.search);
const searchParam = urlParams.get("search");
const viewParam = urlParams.get("view");

if (searchParam) {
  showView("search", searchParam);
} else if (viewParam && views[viewParam] && viewParam !== "search") {
  showView(viewParam);
} else {
  showView("home");
}
