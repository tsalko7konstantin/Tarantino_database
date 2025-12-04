const express = require('express');
const db = require('../db');
const router = express.Router();

// Получить все жанры
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT g.*,
        (SELECT COUNT(*) FROM film_genres fg WHERE fg.genre_id = g.id) as films_count
      FROM genres g
      ORDER BY g.title_ru
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
