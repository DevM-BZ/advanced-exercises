// Exercise 15: Image Gallery
// Complete the TODOs below

const galleryImages = [
  {
    id: "aurora-lake",
    title: "Aurora over Frozen Lake",
    location: "Reykjavík, Iceland",
    category: "Nature",
    tags: ["night", "sky", "winter"],
    photographer: "Astrid Holt",
    color: "#1f3f5b",
    url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "desert-dunes",
    title: "Sahara Dunes at Sunrise",
    location: "Merzouga, Morocco",
    category: "Travel",
    tags: ["desert", "sunrise", "travel"],
    photographer: "Noah Jensen",
    color: "#d9a760",
    url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "city-lines",
    title: "City Lines at Dusk",
    location: "Hong Kong",
    category: "Architecture",
    tags: ["city", "lights", "urban"],
    photographer: "Lina Ortega",
    color: "#2a2a4a",
    url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "forest-canopy",
    title: "Emerald Forest Canopy",
    location: "Olympic National Park, USA",
    category: "Nature",
    tags: ["forest", "lush", "green"],
    photographer: "Riley Matthews",
    color: "#1f2f22",
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "street-neon",
    title: "Neon Alley",
    location: "Tokyo, Japan",
    category: "Urban",
    tags: ["night", "neon", "street"],
    photographer: "Mika Sato",
    color: "#301839",
    url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "culinary-art",
    title: "Culinary Artistry",
    location: "Paris, France",
    category: "Food",
    tags: ["food", "gourmet", "restaurant"],
    photographer: "Camille Dupont",
    color: "#6a3d2b",
    url: "https://images.unsplash.com/photo-1546069901-eacef0df6022?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1546069901-eacef0df6022?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "mountain-reflection",
    title: "Reflection of Peaks",
    location: "Banff, Canada",
    category: "Nature",
    tags: ["mountain", "reflection", "lake"],
    photographer: "Elliot Nash",
    color: "#284352",
    url: "https://images.unsplash.com/photo-1459486208975-05d4c74eff9d?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1459486208975-05d4c74eff9d?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "coastal-road",
    title: "Coastal Road Trip",
    location: "Big Sur, USA",
    category: "Travel",
    tags: ["ocean", "road", "travel"],
    photographer: "Harper Klein",
    color: "#325b6b",
    url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=480&q=60",
  },
  {
    id: "desert-star",
    title: "Starry Desert Night",
    location: "Wadi Rum, Jordan",
    category: "Travel",
    tags: ["night", "desert", "stars"],
    photographer: "Omar Rahman",
    color: "#1e1e2f",
    url: "https://images.unsplash.com/photo-1476610182048-b716b8518aae?auto=format&fit=crop&w=1200&q=80",
    thumbnail:
      "https://images.unsplash.com/photo-1476610182048-b716b8518aae?auto=format&fit=crop&w=480&q=60",
  },
];

const allTags = Array.from(
  new Set(galleryImages.flatMap((image) => image.tags))
).sort();

// TODO 1: Define your state object
const state = {
  filters: {
    query: "",
    category: "all",
    tags: [],
    sort: "featured",
  },
  lightbox: {
    open: false,
    activeId: null,
  },
  slideshowActive: false,
  slideshowInterval: 6000,
  focusField: null,
};

// TODO 2: Create updateState function
function updateState(changes) {
  Object.assign(state, changes);
  render();
}

const escapeHtml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const categoryList = ["all", ...new Set(galleryImages.map((img) => img.category))];

const getFilteredImages = () => {
  const { query, category, tags, sort } = state.filters;
  const keyword = query.trim().toLowerCase();
  let results = galleryImages.filter((image) => {
    if (category !== "all" && image.category !== category) return false;
    if (
      tags.length > 0 &&
      !tags.every((tag) => image.tags.includes(tag))
    )
      return false;
    if (!keyword) return true;
    const haystack = `${image.title} ${image.location} ${
      image.photographer
    } ${image.tags.join(" ")}`.toLowerCase();
    return haystack.includes(keyword);
  });

  if (sort === "newest") {
    results = [...results].reverse();
  } else if (sort === "color") {
    results = [...results].sort((a, b) =>
      a.color.localeCompare(b.color)
    );
  }
  return results;
};

const getActiveImage = (filtered) => {
  if (!state.lightbox.open || !state.lightbox.activeId) return null;
  return filtered.find((image) => image.id === state.lightbox.activeId) ?? null;
};

const buildTagMarkup = () =>
  allTags
    .map((tag) => {
      const selected = state.filters.tags.includes(tag);
      return `
        <button
          type="button"
          class="tag ${selected ? "selected" : ""}"
          data-action="toggleTag"
          data-tag="${tag}"
        >
          #${escapeHtml(tag)}
        </button>
      `;
    })
    .join("");

let slideshowTimer = null;

const stopSlideshow = () => {
  if (slideshowTimer !== null) {
    clearInterval(slideshowTimer);
    slideshowTimer = null;
  }
  if (state.slideshowActive) {
    updateState({ slideshowActive: false });
  }
};

const startSlideshow = () => {
  if (slideshowTimer !== null) return;
  if (!state.lightbox.open) return;
  updateState({ slideshowActive: true });
  slideshowTimer = setInterval(() => {
    advanceLightbox(1);
  }, state.slideshowInterval);
};

const advanceLightbox = (direction) => {
  const filtered = getFilteredImages();
  if (filtered.length === 0) return;
  if (!state.lightbox.activeId) {
    updateState({
      lightbox: { open: true, activeId: filtered[0].id },
    });
    return;
  }
  const currentIndex = filtered.findIndex(
    (img) => img.id === state.lightbox.activeId
  );
  const nextIndex =
    currentIndex === -1
      ? 0
      : (currentIndex + direction + filtered.length) % filtered.length;
  updateState({
    lightbox: { open: true, activeId: filtered[nextIndex].id },
  });
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const filteredImages = getFilteredImages();
  const activeImage = getActiveImage(filteredImages);
  const emptyState =
    filteredImages.length === 0
      ? `<div class="empty">No images match your filters. Try adjusting tags or search keywords.</div>`
      : "";

  const grid = filteredImages
    .map(
      (image) => `
        <figure class="card" data-action="openLightbox" data-id="${image.id}">
          <div class="thumb" style="background-color: ${image.color};">
            <img src="${image.thumbnail}" alt="${escapeHtml(
        image.title
      )}" loading="lazy">
          </div>
          <figcaption>
            <div>
              <h3>${escapeHtml(image.title)}</h3>
              <p>${escapeHtml(image.location)}</p>
            </div>
            <span class="category">${escapeHtml(image.category)}</span>
          </figcaption>
        </figure>
      `
    )
    .join("");

  const lightboxMarkup = activeImage
    ? `
      <div class="lightbox">
        <div class="backdrop" data-action="closeLightbox"></div>
        <div class="lightbox-content">
          <header>
            <div>
              <h3>${escapeHtml(activeImage.title)}</h3>
              <p>${escapeHtml(activeImage.location)}</p>
            </div>
            <button type="button" data-action="closeLightbox" aria-label="Close">✕</button>
          </header>
          <div class="lightbox-media" style="background-color: ${activeImage.color};">
            <img src="${activeImage.url}" alt="${escapeHtml(
        activeImage.title
      )}">
          </div>
          <footer>
            <div class="meta">
              <span>by ${escapeHtml(activeImage.photographer)}</span>
              <span>${activeImage.tags.map((tag) => `#${escapeHtml(tag)}`).join(" · ")}</span>
            </div>
            <div class="controls">
              <button type="button" data-action="prevImage" aria-label="Previous">←</button>
              <button type="button" data-action="nextImage" aria-label="Next">→</button>
              <button type="button" data-action="toggleSlideshow">
                ${state.slideshowActive ? "Pause slideshow" : "Start slideshow"}
              </button>
            </div>
          </footer>
        </div>
      </div>
    `
    : "";

  app.innerHTML = `
    <div class="gallery-app">
      <header class="gallery-header">
        <h1>Curated Visual Stories</h1>
        <p>Explore hand-picked imagery from photographers around the world. Filter by theme, tags, or keywords.</p>
      </header>

      <section class="filters">
        <div class="search">
          <input
            type="search"
            id="searchInput"
            placeholder="Search by title, location, or photographer..."
            value="${escapeHtml(state.filters.query)}"
          >
        </div>
        <div class="categories">
          ${categoryList
            .map(
              (category) => `
                <button
                  type="button"
                  class="${state.filters.category === category ? "active" : ""}"
                  data-action="setCategory"
                  data-category="${category}"
                >
                  ${category === "all" ? "All" : escapeHtml(category)}
                </button>
              `
            )
            .join("")}
        </div>
        <div class="tags">
          ${buildTagMarkup()}
        </div>
        <div class="sorting">
          <label>
            Sort
            <select data-action="setSort">
              <option value="featured" ${
                state.filters.sort === "featured" ? "selected" : ""
              }>Featured</option>
              <option value="newest" ${
                state.filters.sort === "newest" ? "selected" : ""
              }>Newest</option>
              <option value="color" ${
                state.filters.sort === "color" ? "selected" : ""
              }>Color tone</option>
            </select>
          </label>
        </div>
      </section>

      <section class="grid">
        ${emptyState || grid}
      </section>

      ${lightboxMarkup}
    </div>
  `;

  if (state.focusField === "searchInput") {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.focus();
      searchInput.setSelectionRange(
        searchInput.value.length,
        searchInput.value.length
      );
    }
    state.focusField = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({
        filters: { ...state.filters, query: event.target.value },
        focusField: "searchInput",
      });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("select[data-action='setSort']")) {
      updateState({
        filters: { ...state.filters, sort: event.target.value },
      });
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button, figure, .backdrop");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "setCategory") {
      updateState({
        filters: { ...state.filters, category: button.dataset.category },
      });
      return;
    }

    if (action === "toggleTag") {
      const tag = button.dataset.tag;
      if (!tag) return;
      const exists = state.filters.tags.includes(tag);
      const tags = exists
        ? state.filters.tags.filter((item) => item !== tag)
        : [...state.filters.tags, tag];
      updateState({ filters: { ...state.filters, tags } });
      return;
    }

    if (action === "openLightbox") {
      const id = button.dataset.id;
      if (!id) return;
      updateState({ lightbox: { open: true, activeId: id } });
      return;
    }

    if (action === "closeLightbox") {
      stopSlideshow();
      updateState({ lightbox: { open: false, activeId: null } });
      return;
    }

    if (action === "prevImage") {
      advanceLightbox(-1);
      return;
    }

    if (action === "nextImage") {
      advanceLightbox(1);
      return;
    }

    if (action === "toggleSlideshow") {
      if (state.slideshowActive) {
        stopSlideshow();
      } else {
        startSlideshow();
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!state.lightbox.open) return;
    if (event.key === "Escape") {
      stopSlideshow();
      updateState({ lightbox: { open: false, activeId: null } });
    } else if (event.key === "ArrowRight") {
      advanceLightbox(1);
    } else if (event.key === "ArrowLeft") {
      advanceLightbox(-1);
    }
  });
}

// TODO 5: Initial render
render();
