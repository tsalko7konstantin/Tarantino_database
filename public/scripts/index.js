// Main page script
import { api } from './api.js';
import { initNav } from './nav.js';

// State
let allFilms = [];
let genres = [];
let currentFilters = {
  genre: '',
  search: '',
  sort: 'year',
  order: 'desc'
};

// DOM Elements
const filmsGrid = document.getElementById('films-grid');
const genreChips = document.getElementById('genre-chips');
const searchInput = document.getElementById('search-input');
const sortButtons = document.querySelectorAll('.sort-btn');
const emptyState = document.getElementById('empty-state');
const randomQuote = document.getElementById('random-quote');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  await loadGenres();
  await loadFilms();
  await loadRandomQuote();
  initFilters();
  initStats();
});

// Load genres
async function loadGenres() {
  try {
    genres = await api.getGenres();
    renderGenreChips();
  } catch (err) {
    console.error('Error loading genres:', err);
  }
}

// Load films
async function loadFilms() {
  try {
    const params = {};
    if (currentFilters.genre) params.genre = currentFilters.genre;
    if (currentFilters.search) params.search = currentFilters.search;
    params.sort = currentFilters.sort;
    params.order = currentFilters.order;
    
    allFilms = await api.getFilms(params);
    renderFilms();
  } catch (err) {
    console.error('Error loading films:', err);
    filmsGrid.innerHTML = '<p style="color: var(--color-red);">Ошибка загрузки фильмов</p>';
  }
}

// Load random quote
async function loadRandomQuote() {
  try {
    const quote = await api.getRandomQuote();
    randomQuote.innerHTML = `
      <p class="hero__quote-text">${quote.text_ru}</p>
      <p class="hero__quote-source">
        ${quote.character_name || 'Неизвестно'}
        <span>— ${quote.film_title}</span>
      </p>
    `;
  } catch (err) {
    randomQuote.style.display = 'none';
  }
}

// Render genre chips
function renderGenreChips() {
  genreChips.innerHTML = `
    <button class="filter-chip ${!currentFilters.genre ? 'active' : ''}" data-genre="">Все</button>
    ${genres.map(g => `
      <button class="filter-chip ${currentFilters.genre === g.code ? 'active' : ''}" data-genre="${g.code}">
        ${g.title_ru}
      </button>
    `).join('')}
  `;
}

// Render films
function renderFilms() {
  if (allFilms.length === 0) {
    filmsGrid.innerHTML = '';
    emptyState.hidden = false;
    return;
  }
  
  emptyState.hidden = true;
  
  filmsGrid.innerHTML = allFilms.map(film => `
    <article class="film-card" data-id="${film.id}">
      <div class="film-card__poster">
        ${film.poster_url 
          ? `<img src="${film.poster_url}" alt="${film.title_ru}" loading="lazy">`
          : `<div style="width:100%;height:100%;background:var(--color-gray-dark);display:flex;align-items:center;justify-content:center;font-size:3rem;">🎬</div>`
        }
        <div class="film-card__overlay"></div>
        <span class="film-card__year">${film.release_year}</span>
        ${film.rating ? `<span class="film-card__rating">★ ${film.rating}</span>` : ''}
      </div>
      <div class="film-card__info">
        <h3 class="film-card__title">${film.title_ru}</h3>
        ${film.title_en ? `<p class="film-card__title-en">${film.title_en}</p>` : ''}
        <div class="film-card__genres">
          ${(film.genres || []).slice(0, 3).map(g => `
            <span class="film-card__genre">${g.title_ru}</span>
          `).join('')}
        </div>
      </div>
    </article>
  `).join('');
  
  // Add click handlers
  document.querySelectorAll('.film-card').forEach(card => {
    card.addEventListener('click', () => {
      window.location.href = `./film.html?id=${card.dataset.id}`;
    });
  });
}

// Initialize filters
function initFilters() {
  // Genre chips
  genreChips.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-chip')) {
      currentFilters.genre = e.target.dataset.genre;
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      loadFilms();
    }
  });
  
  // Search
  let searchTimeout;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      currentFilters.search = e.target.value;
      loadFilms();
    }, 300);
  });
  
  // Sort
  sortButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const sort = btn.dataset.sort;
      
      if (currentFilters.sort === sort) {
        // Toggle order
        currentFilters.order = currentFilters.order === 'desc' ? 'asc' : 'desc';
        btn.dataset.order = currentFilters.order;
      } else {
        // Change sort field
        currentFilters.sort = sort;
        currentFilters.order = 'desc';
        sortButtons.forEach(b => {
          b.classList.remove('active');
          b.dataset.order = 'desc';
        });
        btn.classList.add('active');
      }
      
      loadFilms();
    });
  });
}

// Initialize stats (animated counters)
async function initStats() {
  try {
    const [films, actors, quotes] = await Promise.all([
      api.getFilms(),
      api.getActors(),
      api.getQuotes()
    ]);
    
    animateCounter('stat-films', films.length);
    animateCounter('stat-actors', actors.length);
    animateCounter('stat-quotes', quotes.length);
  } catch (err) {
    console.error('Error loading stats:', err);
  }
}

function animateCounter(elementId, target) {
  const el = document.getElementById(elementId);
  if (!el) return;
  
  let current = 0;
  const duration = 1500;
  const step = target / (duration / 16);
  
  const animate = () => {
    current += step;
    if (current < target) {
      el.textContent = Math.floor(current);
      requestAnimationFrame(animate);
    } else {
      el.textContent = target;
    }
  };
  
  animate();
}
