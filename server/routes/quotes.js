const express = require('express');
const db = require('../db');
const router = express.Router();

// Получить все цитаты
router.get('/', async (req, res, next) => {
  try {
    const { film_id } = req.query;
    
    let query = `
      SELECT q.*, f.title_ru as film_title, c.name as character_name
      FROM quotes q
      JOIN films f ON f.id = q.film_id
      LEFT JOIN characters c ON c.id = q.character_id
    `;
    
    const params = [];
    if (film_id) {
      query += ` WHERE q.film_id = $1`;
      params.push(film_id);
    }
    
    query += ` ORDER BY f.release_year, q.created_at`;
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Получить случайную цитату
router.get('/random', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT q.*, f.title_ru as film_title, f.id as film_id, c.name as character_name
      FROM quotes q
      JOIN films f ON f.id = q.film_id
      LEFT JOIN characters c ON c.id = q.character_id
      ORDER BY RANDOM()
      LIMIT 1
    `);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Цитаты не найдены' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
