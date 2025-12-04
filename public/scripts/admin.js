// Admin panel script
import { api, isLoggedIn, isAdmin, logout } from './api.js';

// Check auth
if (!isLoggedIn() || !isAdmin()) {
  window.location.href = './login.html';
}

// State
let currentSection = 'films';
let editingItem = null;
let editingType = null;

// Data cache
let filmsData = [];
let actorsData = [];
let charactersData = [];
let quotesData = [];
let genresData = [];

// DOM Elements
const navItems = document.querySelectorAll('.admin-nav-item');
const sections = document.querySelectorAll('.admin-section');
const modal = document.getElementById('edit-modal');
const modalTitle = document.getElementById('modal-title');
const formFields = document.getElementById('form-fields');
const editForm = document.getElementById('edit-form');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  initNavigation();
  initModal();
  await loadAllData();
  renderCurrentSection();
});

// Init nav
function initNav() {
  const navAuth = document.getElementById('nav-auth');
  navAuth.innerHTML = `
    <button class="btn btn--ghost" id="logout-btn" style="padding: 8px 16px;">Выйти</button>
  `;
  document.getElementById('logout-btn').addEventListener('click', () => {
    logout();
    window.location.href = './index.html';
  });
}

// Navigation
function initNavigation() {
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      currentSection = item.dataset.section;
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      sections.forEach(s => s.classList.remove('active'));
      document.getElementById(`section-${currentSection}`).classList.add('active');
      renderCurrentSection();
    });
  });
}

// Load all data
async function loadAllData() {
  try {
    [filmsData, actorsData, charactersData, quotesData, genresData] = await Promise.all([
      api.getFilms(),
      api.getActors(),
      api.getCharacters(),
      api.getQuotes(),
      api.getGenres()
    ]);
  } catch (err) {
    console.error('Error loading data:', err);
  }
}

// Render current section
function renderCurrentSection() {
  switch (currentSection) {
    case 'films': renderFilms(); break;
    case 'actors': renderActors(); break;
    case 'characters': renderCharacters(); break;
    case 'quotes': renderQuotes(); break;
    case 'genres': renderGenres(); break;
  }
}

// Render Films
function renderFilms() {
  const list = document.getElementById('films-list');
  const searchInput = document.getElementById('search-films');
  
  const renderList = (filter = '') => {
    const filtered = filmsData.filter(f => 
      f.title_ru.toLowerCase().includes(filter.toLowerCase()) ||
      (f.title_en && f.title_en.toLowerCase().includes(filter.toLowerCase()))
    );
    
    list.innerHTML = filtered.map(film => `
      <div class="admin-item" data-id="${film.id}">
        <div class="admin-item__info">
          <div class="admin-item__poster">
            ${film.poster_url 
              ? `<img src="${film.poster_url}" alt="">`
              : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">🎬</div>'
            }
          </div>
          <div class="admin-item__text">
            <h3 class="admin-item__title">${film.title_ru}</h3>
            <p class="admin-item__subtitle">${film.title_en || ''} (${film.release_year})</p>
            <div class="admin-item__meta">
              ${film.rating ? `<span class="admin-item__tag">★ ${film.rating}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="admin-item__actions">
          <button class="admin-item__btn admin-item__btn--edit" onclick="editItem('films', '${film.id}')">Изменить</button>
          <button class="admin-item__btn admin-item__btn--delete" onclick="deleteItem('films', '${film.id}')">Удалить</button>
        </div>
      </div>
    `).join('');
  };
  
  renderList();
  searchInput.oninput = (e) => renderList(e.target.value);
  
  document.getElementById('add-film-btn').onclick = () => openModal('films', null);
}

// Render Actors
function renderActors() {
  const list = document.getElementById('actors-list');
  const searchInput = document.getElementById('search-actors');
  
  const renderList = (filter = '') => {
    const filtered = actorsData.filter(a => 
      a.name_ru.toLowerCase().includes(filter.toLowerCase()) ||
      (a.name_en && a.name_en.toLowerCase().includes(filter.toLowerCase()))
    );
    
    list.innerHTML = filtered.map(actor => `
      <div class="admin-item" data-id="${actor.id}">
        <div class="admin-item__info">
          <div class="admin-item__avatar">
            ${actor.photo_url 
              ? `<img src="${actor.photo_url}" alt="">`
              : '👤'
            }
          </div>
          <div class="admin-item__text">
            <h3 class="admin-item__title">${actor.name_ru}</h3>
            <p class="admin-item__subtitle">${actor.name_en || ''}</p>
            ${actor.country ? `<span class="admin-item__tag">${actor.country}</span>` : ''}
          </div>
        </div>
        <div class="admin-item__actions">
          <button class="admin-item__btn admin-item__btn--edit" onclick="editItem('actors', '${actor.id}')">Изменить</button>
          <button class="admin-item__btn admin-item__btn--delete" onclick="deleteItem('actors', '${actor.id}')">Удалить</button>
        </div>
      </div>
    `).join('');
  };
  
  renderList();
  searchInput.oninput = (e) => renderList(e.target.value);
  
  document.getElementById('add-actor-btn').onclick = () => openModal('actors', null);
}

// Render Characters
function renderCharacters() {
  const list = document.getElementById('characters-list');
  const searchInput = document.getElementById('search-characters');
  
  const renderList = (filter = '') => {
    const filtered = charactersData.filter(c => 
      c.name.toLowerCase().includes(filter.toLowerCase())
    );
    
    list.innerHTML = filtered.map(char => `
      <div class="admin-item" data-id="${char.id}">
        <div class="admin-item__info">
          <div class="admin-item__avatar">
            ${char.image_url 
              ? `<img src="${char.image_url}" alt="">`
              : '🎭'
            }
          </div>
          <div class="admin-item__text">
            <h3 class="admin-item__title">${char.name}</h3>
            <p class="admin-item__subtitle">${char.film_title || ''}</p>
          </div>
        </div>
        <div class="admin-item__actions">
          <button class="admin-item__btn admin-item__btn--edit" onclick="editItem('characters', '${char.id}')">Изменить</button>
          <button class="admin-item__btn admin-item__btn--delete" onclick="deleteItem('characters', '${char.id}')">Удалить</button>
        </div>
      </div>
    `).join('');
  };
  
  renderList();
  searchInput.oninput = (e) => renderList(e.target.value);
  
  document.getElementById('add-character-btn').onclick = () => openModal('characters', null);
}

// Render Quotes
function renderQuotes() {
  const list = document.getElementById('quotes-list');
  const searchInput = document.getElementById('search-quotes');
  
  const renderList = (filter = '') => {
    const filtered = quotesData.filter(q => 
      q.text_ru.toLowerCase().includes(filter.toLowerCase())
    );
    
    list.innerHTML = filtered.map(quote => `
      <div class="admin-item" data-id="${quote.id}">
        <div class="admin-item__info">
          <div class="admin-item__avatar">💬</div>
          <div class="admin-item__text">
            <h3 class="admin-item__title">"${quote.text_ru.substring(0, 80)}..."</h3>
            <p class="admin-item__subtitle">${quote.character_name || 'Неизвестно'} — ${quote.film_title}</p>
          </div>
        </div>
        <div class="admin-item__actions">
          <button class="admin-item__btn admin-item__btn--edit" onclick="editItem('quotes', '${quote.id}')">Изменить</button>
          <button class="admin-item__btn admin-item__btn--delete" onclick="deleteItem('quotes', '${quote.id}')">Удалить</button>
        </div>
      </div>
    `).join('');
  };
  
  renderList();
  searchInput.oninput = (e) => renderList(e.target.value);
  
  document.getElementById('add-quote-btn').onclick = () => openModal('quotes', null);
}

// Render Genres
function renderGenres() {
  const list = document.getElementById('genres-list');
  
  list.innerHTML = genresData.map(genre => `
    <div class="admin-item" data-id="${genre.id}">
      <div class="admin-item__info">
        <div class="admin-item__avatar">🏷️</div>
        <div class="admin-item__text">
          <h3 class="admin-item__title">${genre.title_ru}</h3>
          <p class="admin-item__subtitle">${genre.title_en || ''} (${genre.code})</p>
          <span class="admin-item__tag">${genre.films_count || 0} фильмов</span>
        </div>
      </div>
      <div class="admin-item__actions">
        <button class="admin-item__btn admin-item__btn--edit" onclick="editItem('genres', '${genre.id}')">Изменить</button>
        <button class="admin-item__btn admin-item__btn--delete" onclick="deleteItem('genres', '${genre.id}')">Удалить</button>
      </div>
    </div>
  `).join('');
  
  document.getElementById('add-genre-btn').onclick = () => openModal('genres', null);
}

// Modal
function initModal() {
  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-cancel').onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };
  
  editForm.onsubmit = async (e) => {
    e.preventDefault();
    await saveItem();
  };
}

function openModal(type, id) {
  editingType = type;
  editingItem = id;
  
  const isNew = !id;
  modalTitle.textContent = isNew ? getAddTitle(type) : getEditTitle(type);
  
  let item = null;
  if (!isNew) {
    switch (type) {
      case 'films': item = filmsData.find(f => f.id === id); break;
      case 'actors': item = actorsData.find(a => a.id === id); break;
      case 'characters': item = charactersData.find(c => c.id === id); break;
      case 'quotes': item = quotesData.find(q => q.id === id); break;
      case 'genres': item = genresData.find(g => g.id === id); break;
    }
  }
  
  formFields.innerHTML = getFormFields(type, item);
  modal.classList.add('active');
}

function closeModal() {
  modal.classList.remove('active');
  editingItem = null;
  editingType = null;
}

function getAddTitle(type) {
  const titles = {
    films: 'Добавить фильм',
    actors: 'Добавить актёра',
    characters: 'Добавить персонажа',
    quotes: 'Добавить цитату',
    genres: 'Добавить жанр'
  };
  return titles[type];
}

function getEditTitle(type) {
  const titles = {
    films: 'Редактировать фильм',
    actors: 'Редактировать актёра',
    characters: 'Редактировать персонажа',
    quotes: 'Редактировать цитату',
    genres: 'Редактировать жанр'
  };
  return titles[type];
}

function getFormFields(type, item) {
  switch (type) {
    case 'films':
      return `
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Название (RU) *</label>
            <input type="text" class="form-input" name="title_ru" value="${item?.title_ru || ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Название (EN)</label>
            <input type="text" class="form-input" name="title_en" value="${item?.title_en || ''}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Год выпуска *</label>
            <input type="number" class="form-input" name="release_year" value="${item?.release_year || ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Рейтинг</label>
            <input type="number" class="form-input" name="rating" step="0.1" min="0" max="10" value="${item?.rating || ''}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea class="form-textarea" name="synopsis">${item?.synopsis || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Слоган</label>
          <input type="text" class="form-input" name="tagline" value="${item?.tagline || ''}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Длительность (мин)</label>
            <input type="number" class="form-input" name="runtime_minutes" value="${item?.runtime_minutes || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Возрастной рейтинг</label>
            <input type="text" class="form-input" name="age_rating" value="${item?.age_rating || ''}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Бюджет ($)</label>
            <input type="number" class="form-input" name="budget" value="${item?.budget || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Сборы ($)</label>
            <input type="number" class="form-input" name="box_office" value="${item?.box_office || ''}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">URL постера</label>
          <input type="text" class="form-input" name="poster_url" value="${item?.poster_url || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">URL трейлера</label>
          <input type="text" class="form-input" name="trailer_url" value="${item?.trailer_url || ''}">
        </div>
      `;
    case 'actors':
      return `
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Имя (RU) *</label>
            <input type="text" class="form-input" name="name_ru" value="${item?.name_ru || ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Имя (EN)</label>
            <input type="text" class="form-input" name="name_en" value="${item?.name_en || ''}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Дата рождения</label>
            <input type="date" class="form-input" name="birth_date" value="${item?.birth_date?.substring(0, 10) || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Страна</label>
            <input type="text" class="form-input" name="country" value="${item?.country || ''}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Биография</label>
          <textarea class="form-textarea" name="biography">${item?.biography || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">URL фото</label>
          <input type="text" class="form-input" name="photo_url" value="${item?.photo_url || ''}">
        </div>
      `;
    case 'characters':
      return `
        <div class="form-group">
          <label class="form-label">Имя персонажа *</label>
          <input type="text" class="form-input" name="name" value="${item?.name || ''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea class="form-textarea" name="description">${item?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">URL изображения</label>
          <input type="text" class="form-input" name="image_url" value="${item?.image_url || ''}">
        </div>
      `;
    case 'quotes':
      return `
        <div class="form-group">
          <label class="form-label">Цитата (RU) *</label>
          <textarea class="form-textarea" name="text_ru" required>${item?.text_ru || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Цитата (EN)</label>
          <textarea class="form-textarea" name="text_en">${item?.text_en || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Фильм *</label>
          <select class="form-select" name="film_id" required>
            <option value="">Выберите фильм</option>
            ${filmsData.map(f => `
              <option value="${f.id}" ${item?.film_id === f.id ? 'selected' : ''}>${f.title_ru}</option>
            `).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Персонаж</label>
          <select class="form-select" name="character_id">
            <option value="">Не выбран</option>
            ${charactersData.map(c => `
              <option value="${c.id}" ${item?.character_id === c.id ? 'selected' : ''}>${c.name}</option>
            `).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Описание сцены</label>
          <input type="text" class="form-input" name="scene_description" value="${item?.scene_description || ''}">
        </div>
      `;
    case 'genres':
      return `
        <div class="form-group">
          <label class="form-label">Код *</label>
          <input type="text" class="form-input" name="code" value="${item?.code || ''}" required>
          <p class="form-hint">Латинский код, например: crime, thriller</p>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Название (RU) *</label>
            <input type="text" class="form-input" name="title_ru" value="${item?.title_ru || ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Название (EN)</label>
            <input type="text" class="form-input" name="title_en" value="${item?.title_en || ''}">
          </div>
        </div>
      `;
    default:
      return '';
  }
}

async function saveItem() {
  const formData = new FormData(editForm);
  const data = Object.fromEntries(formData);
  
  // Clean empty strings
  Object.keys(data).forEach(key => {
    if (data[key] === '') data[key] = null;
  });
  
  try {
    if (editingItem) {
      // Update
      switch (editingType) {
        case 'films': await api.admin.updateFilm(editingItem, data); break;
        case 'actors': await api.admin.updateActor(editingItem, data); break;
        case 'characters': await api.admin.updateCharacter(editingItem, data); break;
        case 'quotes': await api.admin.updateQuote(editingItem, data); break;
        case 'genres': await api.admin.updateGenre(editingItem, data); break;
      }
    } else {
      // Create
      switch (editingType) {
        case 'films': await api.admin.createFilm(data); break;
        case 'actors': await api.admin.createActor(data); break;
        case 'characters': await api.admin.createCharacter(data); break;
        case 'quotes': await api.admin.createQuote(data); break;
        case 'genres': await api.admin.createGenre(data); break;
      }
    }
    
    closeModal();
    await loadAllData();
    renderCurrentSection();
  } catch (err) {
    alert('Ошибка: ' + err.message);
  }
}

// Global functions for onclick handlers
window.editItem = (type, id) => openModal(type, id);

window.deleteItem = async (type, id) => {
  if (!confirm('Удалить эту запись?')) return;
  
  try {
    switch (type) {
      case 'films': await api.admin.deleteFilm(id); break;
      case 'actors': await api.admin.deleteActor(id); break;
      case 'characters': await api.admin.deleteCharacter(id); break;
      case 'quotes': await api.admin.deleteQuote(id); break;
      case 'genres': await api.admin.deleteGenre(id); break;
    }
    
    await loadAllData();
    renderCurrentSection();
  } catch (err) {
    alert('Ошибка удаления: ' + err.message);
  }
};
