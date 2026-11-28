// Funciones que usan las dos páginas

// ---------- API ----------
async function fetchFromApi(endpoint, params = "", language = apiLang()) {
  const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=${language}${params}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Error " + response.status);
  }
  return await response.json();
}

// ---------- Utilidades ----------
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Si la película no tiene póster, se dibuja uno sencillo
function posterUrl(path) {
  if (path) {
    return IMG_URL + path;
  }

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='450'>
    <rect width='100%' height='100%' fill='#1f3d35'/>
    <text x='50%' y='50%' fill='#9cc2b6' font-family='Arial' font-size='20' text-anchor='middle'>${t("no_image")}</text>
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// ---------- Favoritos (localStorage) ----------
function getFavorites() {
  try {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem("favorites", JSON.stringify(list));
}

function isFavorite(id) {
  return getFavorites().some(function (movie) {
    return movie.id === id;
  });
}

// Guardamos solo los datos necesarios para pintar la tarjeta
function toggleFavorite(movie) {
  let favorites = getFavorites();

  if (isFavorite(movie.id)) {
    favorites = favorites.filter(function (m) {
      return m.id !== movie.id;
    });
  } else {
    favorites.push({
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average
    });
  }

  saveFavorites(favorites);
  updateFavCount();
}

function updateFavCount() {
  const counter = document.getElementById("fav-count");
  if (counter) {
    counter.textContent = getFavorites().length;
  }
}

// ---------- Mensajes ----------
function showMessage(text) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.classList.remove("hidden");
}

function hideMessage() {
  document.getElementById("message").classList.add("hidden");
}

// ---------- Tema (oscuro / claro) ----------
function getTheme() {
  return document.documentElement.getAttribute("data-theme") || "dark";
}

function updateThemeButton() {
  const button = document.getElementById("theme-btn");
  // Muestra el icono del tema al que vas a cambiar
  button.textContent = getTheme() === "dark" ? "☀" : "☾";
}

function toggleTheme() {
  const newTheme = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);

  try {
    localStorage.setItem("theme", newTheme);
  } catch (error) {
    console.error(error);
  }

  updateThemeButton();
}

// ---------- Cabecera (igual en las dos páginas) ----------
function initHeader() {
  // Idioma
  const langSelect = document.getElementById("lang-select");
  langSelect.value = getLang();
  langSelect.addEventListener("change", function () {
    setLang(langSelect.value);
    location.reload();
  });

  // Tema
  document.getElementById("theme-btn").addEventListener("click", toggleTheme);
  updateThemeButton();

  // Búsqueda
  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const term = input.value.trim();

    if (term === "") {
      return;
    }

    // En index.html la gestiona main.js; en detalle.html volvemos al index
    if (typeof window.handleSearch === "function") {
      window.handleSearch(term);
    } else {
      location.href = "index.html?search=" + encodeURIComponent(term);
    }
  });

  applyTranslations();
  updateFavCount();
  updateNavPill();
  window.addEventListener("resize", updateNavPill);

  // Cuando carga la tipografía cambia el ancho de los botones
  if (document.fonts) {
    document.fonts.ready.then(updateNavPill);
  }
}

// Mueve el fondo del menú hasta el botón activo
function updateNavPill() {
  const pill = document.getElementById("nav-pill");
  const active = document.querySelector(".nav-btn.active");

  if (!pill) {
    return;
  }

  if (!active) {
    pill.style.opacity = 0;
    return;
  }

  pill.style.width = active.offsetWidth + "px";
  pill.style.transform = "translateX(" + active.offsetLeft + "px)";
  pill.style.opacity = 1;
}

initHeader();
