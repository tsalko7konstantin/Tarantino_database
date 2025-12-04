const express = require('express');
const db = require('../db');
const router = express.Router();

// Получить всех персонажей
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT c.*,
        (SELECT f.title_ru FROM films f
         JOIN film_characters fc ON fc.film_id = f.id
         WHERE fc.character_id = c.id
         LIMIT 1) as film_title
      FROM characters c
      ORDER BY c.name
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Получить персонажа по ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const charResult = await db.query('SELECT * FROM characters WHERE id = $1', [id]);
    if (charResult.rows.length === 0) {
      return res.status(404).json({ error: 'Персонаж не найден' });
    }
    
    // Фильмы с персонажем
    const filmsResult = await db.query(`
      SELECT f.*, fc.importance, a.name_ru as actor_name, a.id as actor_id
      FROM films f
      JOIN film_characters fc ON fc.film_id = f.id
      LEFT JOIN actors a ON a.id = fc.actor_id
      WHERE fc.character_id = $1
      ORDER BY f.release_year
    `, [id]);
    
    // Цитаты персонажа
    const quotesResult = await db.query(`
      SELECT q.*, f.title_ru as film_title
      FROM quotes q
      JOIN films f ON f.id = q.film_id
      WHERE q.character_id = $1
    `, [id]);
    
    res.json({
      ...charResult.rows[0],
      films: filmsResult.rows,
      quotes: quotesResult.rows
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
