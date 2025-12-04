// Film page script
import { api } from './api.js';
import { initNav } from './nav.js';

const filmPage = document.getElementById('film-page');

document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  
  const params = new URLSearchParams(window.location.search);
  const filmId = params.get('id');
  
  if (!filmId) {
    filmPage.innerHTML = '<p style="text-align:center;padding:100px;color:var(--color-red);">Фильм не найден</p>';
    return;
  }
  
  await loadFilm(filmId);
});

async function loadFilm(id) {
  try {
    const film = await api.getFilm(id);
    document.title = `${film.title_ru} — Тарантино`;
    renderFilm(film);
  } catch (err) {
    console.error('Error loading film:', err);
    filmPage.innerHTML = '<p style="text-align:center;padding:100px;color:var(--color-red);">Ошибка загрузки фильма</p>';
  }
}

function renderFilm(film) {
  const formatMoney = (num) => {
    if (!num) return '—';
    return '$' + num.toLocaleString('ru-RU');
  };
  
  const formatRuntime = (min) => {
    if (!min) return '';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${h}ч ${m}мин`;
  };
  
  filmPage.innerHTML = `
    <!-- HERO -->
    <section class="film-hero">
      <div class="film-hero__bg">
        <img src="${film.poster_url || ''}" alt="" class="film-hero__bg-image">
        <div class="film-hero__overlay"></div>
      </div>
      
      <div class="film-hero__content">
        <div class="film-hero__poster">
          ${film.poster_url 
            ? `<img src="${film.poster_url}" alt="${film.title_ru}">`
            : `<div style="width:100%;aspect-ratio:2/3;background:var(--color-gray-dark);display:flex;align-items:center;justify-content:center;font-size:4rem;border-radius:var(--border-radius);">🎬</div>`
          }
          ${film.rating ? `<div class="film-hero__poster-badge">★${film.rating}</div>` : ''}
        </div>
        
        <div class="film-hero__info">
          <div class="film-hero__meta">
            <span class="film-hero__year">${film.release_year}</span>
            ${film.runtime_minutes ? `<span class="film-hero__runtime">🕐 ${formatRuntime(film.runtime_minutes)}</span>` : ''}
            ${film.age_rating ? `<span class="film-hero__age">${film.age_rating}</span>` : ''}
          </div>
          
          <h1 class="film-hero__title">${film.title_ru}</h1>
          ${film.title_en ? `<p class="film-hero__title-en">${film.title_en}</p>` : ''}
          
          ${film.tagline ? `<p class="film-hero__tagline">"${film.tagline}"</p>` : ''}
          
          <div class="film-hero__genres">
            ${(film.genres || []).map(g => `
              <span class="film-hero__genre">${g.title_ru}</span>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
    
    <!-- CONTENT -->
    <div class="film-content">
      <!-- Synopsis -->
      ${film.synopsis ? `
        <section class="film-section">
          <h2 class="film-section__title">Сюжет</h2>
          <p class="film-synopsis">${film.synopsis}</p>
        </section>
      ` : ''}
      
      <!-- Details -->
      <section class="film-section">
        <h2 class="film-section__title">Информация</h2>
        <div class="film-details">
          <div class="film-detail">
            <div class="film-detail__label">Год выпуска</div>
            <div class="film-detail__value">${film.release_year}</div>
          </div>
          ${film.runtime_minutes ? `
            <div class="film-detail">
              <div class="film-detail__label">Длительность</div>
              <div class="film-detail__value">${formatRuntime(film.runtime_minutes)}</div>
            </div>
          ` : ''}
          ${film.budget ? `
            <div class="film-detail">
              <div class="film-detail__label">Бюджет</div>
              <div class="film-detail__value film-detail__value--money">${formatMoney(film.budget)}</div>
            </div>
          ` : ''}
          ${film.box_office ? `
            <div class="film-detail">
              <div class="film-detail__label">Сборы</div>
              <div class="film-detail__value film-detail__value--money">${formatMoney(film.box_office)}</div>
            </div>
          ` : ''}
        </div>
      </section>
      
      <!-- Actors -->
      ${film.actors && film.actors.length > 0 ? `
        <section class="film-section">
          <h2 class="film-section__title">Актёры</h2>
          <div class="actors-grid">
            ${film.actors.map(actor => `
              <article class="actor-card">
                <div class="actor-card__photo">
                  ${actor.photo_url 
                    ? `<img src="${actor.photo_url}" alt="${actor.name_ru}" loading="lazy">`
                    : `<div class="actor-card__photo-placeholder">👤</div>`
                  }
                </div>
                <div class="actor-card__info">
                  <h3 class="actor-card__name">${actor.name_ru}</h3>
                  <p class="actor-card__role">
                    ${actor.role_name || 'Актёр'}
                    ${actor.is_main ? '<span>(главная роль)</span>' : ''}
                  </p>
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      ` : ''}
      
      <!-- Characters -->
      ${film.characters && film.characters.length > 0 ? `
        <section class="film-section">
          <h2 class="film-section__title">Персонажи</h2>
          <div class="characters-list">
            ${film.characters.map(char => `
              <article class="character-item">
                <div class="character-item__avatar">
                  ${char.image_url 
                    ? `<img src="${char.image_url}" alt="${char.name}">`
                    : '🎭'
                  }
                </div>
                <div class="character-item__info">
                  <h3 class="character-item__name">${char.name}</h3>
                  ${char.actor_name ? `<p class="character-item__actor">Играет: ${char.actor_name}</p>` : ''}
                  ${char.description ? `<p class="character-item__desc">${char.description}</p>` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      ` : ''}
      
      <!-- Quotes -->
      ${film.quotes && film.quotes.length > 0 ? `
        <section class="film-section">
          <h2 class="film-section__title">Культовые цитаты</h2>
          <div class="quotes-list">
            ${film.quotes.map(quote => `
              <article class="quote-card">
                <p class="quote-card__text">${quote.text_ru}</p>
                <div class="quote-card__meta">
                  ${quote.character_name ? `<span class="quote-card__character">${quote.character_name}</span>` : ''}
                  ${quote.scene_description ? `<span class="quote-card__scene">${quote.scene_description}</span>` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      ` : ''}
      
      <!-- Trailer -->
      ${film.trailer_url ? `
        <section class="film-section">
          <h2 class="film-section__title">Трейлер</h2>
          <div class="trailer-wrapper">
            <iframe src="${film.trailer_url}" allowfullscreen></iframe>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}
