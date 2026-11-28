const detailContainer = document.getElementById("detail");
const modal = document.getElementById("trailer-modal");
const trailerFrame = document.getElementById("trailer-frame");
const trailerLink = document.getElementById("trailer-yt");

// Cogemos el id de la URL: detalle.html?id=123
const params = new URLSearchParams(window.location.search);
const movieId = Number(params.get("id"));

async function loadMovie() {
  if (!movieId) {
    showMessage(t("not_found"));
    return;
  }

  try {
    const movie = await fetchFromApi(`/movie/${movieId}`, "&append_to_response=credits");

    // Si no hay sinopsis en este idioma, usamos la versión en inglés
    if (!movie.overview) {
      const english = await fetchFromApi(`/movie/${movieId}`, "", "en-US");
      movie.overview = english.overview;
      if (!movie.tagline) {
        movie.tagline = english.tagline;
      }
    }

    const trailer = await getTrailer();
    showMovie(movie, trailer);
  } catch (error) {
    showMessage(t("error_movie"));
    console.error(error);
  }
}

// ---------- Tráiler ----------
// Busca primero en el idioma de la web y, si no hay, en inglés
async function getTrailer() {
  const languages = [apiLang(), "en-US"];

  for (const language of languages) {
    try {
      const data = await fetchFromApi(`/movie/${movieId}/videos`, "", language);
      const video = pickTrailer(data.results);

      if (video) {
        return video;
      }
    } catch (error) {
      console.error(error);
    }
  }

  return null;
}

function pickTrailer(videos) {
  const youtube = videos.filter(function (video) {
    return video.site === "YouTube";
  });

  // Mejor un tráiler; si no hay, vale un teaser
  return (
    youtube.find(function (v) { return v.type === "Trailer" && v.official; }) ||
    youtube.find(function (v) { return v.type === "Trailer"; }) ||
    youtube.find(function (v) { return v.type === "Teaser"; }) ||
    null
  );
}

function showMovie(movie, trailer) {
  document.title = movie.title + " - Cineverse";

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "N/A";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "-";
  const title = escapeHtml(movie.title);

  const genres = movie.genres
    .map(function (g) {
      return `<span class="tag">${escapeHtml(g.name)}</span>`;
    })
    .join("");

  // Los 6 primeros actores
  const cast = movie.credits.cast
    .slice(0, 6)
    .map(function (actor) {
      return actor.name;
    })
    .join(", ");

  const trailerHtml = trailer
    ? `<button id="trailer-btn" class="detail-btn trailer">${t("trailer")}</button>`
    : `<span class="no-trailer">${t("no_trailer")}</span>`;

  detailContainer.innerHTML = `
    <div class="detail">
      <img class="detail-poster" src="${posterUrl(movie.poster_path)}" alt="${title}">
      <div class="detail-info">
        <h1>${title} (${year})</h1>
        ${movie.tagline ? `<p class="detail-tagline">${escapeHtml(movie.tagline)}</p>` : ""}

        <div class="detail-meta">
          <span class="rating">★ ${rating}</span>
          <span>${movie.runtime ? movie.runtime + " " + t("min") : ""}</span>
          <span>${movie.release_date || ""}</span>
        </div>

        <div class="tags">${genres}</div>

        <h3>${t("overview")}</h3>
        <p>${escapeHtml(movie.overview || t("no_overview"))}</p>

        <h3>${t("cast")}</h3>
        <p>${escapeHtml(cast || t("no_cast"))}</p>

        <div class="detail-buttons">
          <button id="detail-fav" class="detail-btn"></button>
          ${trailerHtml}
        </div>
      </div>
    </div>
  `;

  // Botón de favoritos
  const favButton = document.getElementById("detail-fav");
  updateFavButton(favButton);

  favButton.addEventListener("click", function () {
    toggleFavorite(movie);
    updateFavButton(favButton);
  });

  // Botón del tráiler
  if (trailer) {
    document.getElementById("trailer-btn").addEventListener("click", function () {
      openTrailer(trailer.key);
    });
  }
}

function updateFavButton(button) {
  if (isFavorite(movieId)) {
    button.textContent = t("remove_fav");
    button.classList.add("remove");
  } else {
    button.textContent = t("add_fav");
    button.classList.remove("remove");
  }
}

// ---------- Ventana del tráiler ----------
function openTrailer(key) {
  trailerFrame.src = `https://www.youtube-nocookie.com/embed/${key}?autoplay=1`;
  trailerLink.href = `https://www.youtube.com/watch?v=${key}`;
  modal.classList.remove("hidden");
}

function closeTrailer() {
  modal.classList.add("hidden");
  // Al vaciar el src el vídeo se para
  trailerFrame.src = "";
}

document.getElementById("modal-close").addEventListener("click", closeTrailer);

// Cerrar al hacer clic fuera del vídeo
modal.addEventListener("click", function (event) {
  if (event.target === modal) {
    closeTrailer();
  }
});

// Cerrar con la tecla Escape
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeTrailer();
  }
});

loadMovie();
