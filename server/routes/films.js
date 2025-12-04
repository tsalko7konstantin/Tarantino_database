const express = require('express');
const db = require('../db');
const router = express.Router();

// Получить все фильмы
router.get('/', async (req, res, next) => {
  try {
    const { genre, sort = 'year', order = 'desc', search } = req.query;
    
    let query = `
      SELECT f.id, f.title_ru, f.title_en, f.release_year, f.synopsis, 
             f.poster_url, f.trailer_url, f.runtime_minutes, f.rating, 
             f.age_rating, f.budget, f.box_office, f.tagline,
             f.created_at, f.updated_at
      FROM films f
    `;
    
    const conditions = [];
    const params = [];
    
    if (genre) {
      query += ` JOIN film_genres fg ON fg.film_id = f.id JOIN genres g ON g.id = fg.genre_id`;
      conditions.push(`g.code = $${params.length + 1}`);
      params.push(genre);
    }
    
    if (search) {
      const searchTerm = search.trim().toLowerCase();
      conditions.push(`(LOWER(f.title_ru) LIKE $${params.length + 1} OR LOWER(f.title_en) LIKE $${params.length + 1})`);
      params.push(`%${searchTerm}%`);
    }
    
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    // Group by для избежания дубликатов при JOIN
    query += ` GROUP BY f.id`;
    
    const sortField = sort === 'rating' ? 'f.rating' : 'f.release_year';
    const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortField} ${sortOrder} NULLS LAST`;
    
    const result = await db.query(query, params);
    
    // Получаем жанры отдельным запросом для каждого фильма
    const filmsWithGenres = await Promise.all(result.rows.map(async (film) => {
      const genresResult = await db.query(`
        SELECT g.id, g.code, g.title_ru 
        FROM genres g
        JOIN film_genres fg ON fg.genre_id = g.id
        WHERE fg.film_id = $1
      `, [film.id]);
      return { ...film, genres: genresResult.rows };
    }));
    
    res.json(filmsWithGenres);
  } catch (err) {
    next(err);
  }
});

// Получить фильм по ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Основная информация о фильме
    const filmResult = await db.query('SELECT * FROM films WHERE id = $1', [id]);
    if (filmResult.rows.length === 0) {
      return res.status(404).json({ error: 'Фильм не найден' });
    }
    
    const film = filmResult.rows[0];
    
    // Жанры
    const genresResult = await db.query(`
      SELECT g.* FROM genres g
      JOIN film_genres fg ON fg.genre_id = g.id
      WHERE fg.film_id = $1
    `, [id]);
    
    // Актёры
    const actorsResult = await db.query(`
      SELECT a.*, fa.role_name, fa.is_main FROM actors a
      JOIN film_actors fa ON fa.actor_id = a.id
      WHERE fa.film_id = $1
      ORDER BY fa.is_main DESC, a.name_ru
    `, [id]);
    
    // Персонажи
    const charactersResult = await db.query(`
      SELECT c.*, fc.importance, a.name_ru as actor_name, a.id as actor_id
      FROM characters c
      JOIN film_characters fc ON fc.character_id = c.id
      LEFT JOIN actors a ON a.id = fc.actor_id
      WHERE fc.film_id = $1
      ORDER BY fc.importance
    `, [id]);
    
    // Цитаты
    const quotesResult = await db.query(`
      SELECT q.*, c.name as character_name
      FROM quotes q
      LEFT JOIN characters c ON c.id = q.character_id
      WHERE q.film_id = $1
    `, [id]);
    
    res.json({
      ...film,
      genres: genresResult.rows,
      actors: actorsResult.rows,
      characters: charactersResult.rows,
      quotes: quotesResult.rows
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
