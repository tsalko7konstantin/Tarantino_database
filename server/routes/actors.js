const express = require('express');
const db = require('../db');
const router = express.Router();

// Получить всех актёров
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT a.*,
        (SELECT COUNT(*) FROM film_actors fa WHERE fa.actor_id = a.id) as films_count
      FROM actors a
      ORDER BY a.name_ru
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Получить актёра по ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const actorResult = await db.query('SELECT * FROM actors WHERE id = $1', [id]);
    if (actorResult.rows.length === 0) {
      return res.status(404).json({ error: 'Актёр не найден' });
    }
    
    // Фильмы актёра
    const filmsResult = await db.query(`
      SELECT f.*, fa.role_name, fa.is_main
      FROM films f
      JOIN film_actors fa ON fa.film_id = f.id
      WHERE fa.actor_id = $1
      ORDER BY f.release_year DESC
    `, [id]);
    
    res.json({
      ...actorResult.rows[0],
      films: filmsResult.rows
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
