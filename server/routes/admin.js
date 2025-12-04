const express = require('express');
const db = require('../db');
const router = express.Router();

// Middleware для проверки админа
async function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Не авторизован' });
  }

  const result = await db.query(
    `SELECT u.id, u.username, u.role
     FROM users u
     JOIN sessions s ON s.user_id = u.id
     WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Сессия истекла' });
  }

  if (result.rows[0].role !== 'admin') {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }

  req.user = result.rows[0];
  next();
}

// ==================== FILMS ====================

router.post('/films', requireAdmin, async (req, res, next) => {
  try {
    const { title_ru, title_en, release_year, synopsis, poster_url, trailer_url,
            runtime_minutes, rating, age_rating, budget, box_office, tagline } = req.body;

    const result = await db.query(
      `INSERT INTO films (title_ru, title_en, release_year, synopsis, poster_url, trailer_url,
                          runtime_minutes, rating, age_rating, budget, box_office, tagline)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [title_ru, title_en, release_year, synopsis, poster_url, trailer_url,
       runtime_minutes, rating, age_rating, budget, box_office, tagline]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/films/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title_ru, title_en, release_year, synopsis, poster_url, trailer_url,
            runtime_minutes, rating, age_rating, budget, box_office, tagline } = req.body;

    const result = await db.query(
      `UPDATE films SET
         title_ru = COALESCE($2, title_ru),
         title_en = COALESCE($3, title_en),
         release_year = COALESCE($4, release_year),
         synopsis = COALESCE($5, synopsis),
         poster_url = COALESCE($6, poster_url),
         trailer_url = COALESCE($7, trailer_url),
         runtime_minutes = COALESCE($8, runtime_minutes),
         rating = COALESCE($9, rating),
         age_rating = COALESCE($10, age_rating),
         budget = COALESCE($11, budget),
         box_office = COALESCE($12, box_office),
         tagline = COALESCE($13, tagline),
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, title_ru, title_en, release_year, synopsis, poster_url, trailer_url,
       runtime_minutes, rating, age_rating, budget, box_office, tagline]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Фильм не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/films/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM films WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Фильм не найден' });
    }

    res.json({ success: true, deletedId: id });
  } catch (err) {
    next(err);
  }
});

// ==================== ACTORS ====================

router.post('/actors', requireAdmin, async (req, res, next) => {
  try {
    const { name_ru, name_en, biography, birth_date, country, photo_url } = req.body;

    const result = await db.query(
      `INSERT INTO actors (name_ru, name_en, biography, birth_date, country, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name_ru, name_en, biography, birth_date, country, photo_url]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/actors/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name_ru, name_en, biography, birth_date, country, photo_url } = req.body;

    const result = await db.query(
      `UPDATE actors SET
         name_ru = COALESCE($2, name_ru),
         name_en = COALESCE($3, name_en),
         biography = COALESCE($4, biography),
         birth_date = COALESCE($5, birth_date),
         country = COALESCE($6, country),
         photo_url = COALESCE($7, photo_url)
       WHERE id = $1
       RETURNING *`,
      [id, name_ru, name_en, biography, birth_date, country, photo_url]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Актёр не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/actors/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM actors WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ==================== CHARACTERS ====================

router.post('/characters', requireAdmin, async (req, res, next) => {
  try {
    const { name, description, image_url } = req.body;

    const result = await db.query(
      `INSERT INTO characters (name, description, image_url)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, description, image_url]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/characters/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, image_url } = req.body;

    const result = await db.query(
      `UPDATE characters SET
         name = COALESCE($2, name),
         description = COALESCE($3, description),
         image_url = COALESCE($4, image_url)
       WHERE id = $1
       RETURNING *`,
      [id, name, description, image_url]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Персонаж не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/characters/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM characters WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ==================== QUOTES ====================

router.post('/quotes', requireAdmin, async (req, res, next) => {
  try {
    const { text_ru, text_en, film_id, character_id, scene_description } = req.body;

    const result = await db.query(
      `INSERT INTO quotes (text_ru, text_en, film_id, character_id, scene_description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [text_ru, text_en, film_id, character_id, scene_description]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/quotes/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text_ru, text_en, film_id, character_id, scene_description } = req.body;

    const result = await db.query(
      `UPDATE quotes SET
         text_ru = COALESCE($2, text_ru),
         text_en = COALESCE($3, text_en),
         film_id = COALESCE($4, film_id),
         character_id = $5,
         scene_description = COALESCE($6, scene_description)
       WHERE id = $1
       RETURNING *`,
      [id, text_ru, text_en, film_id, character_id, scene_description]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Цитата не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/quotes/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM quotes WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ==================== GENRES ====================

router.post('/genres', requireAdmin, async (req, res, next) => {
  try {
    const { code, title_ru, title_en } = req.body;

    const result = await db.query(
      `INSERT INTO genres (code, title_ru, title_en)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [code, title_ru, title_en]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/genres/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { code, title_ru, title_en } = req.body;

    const result = await db.query(
      `UPDATE genres SET
         code = COALESCE($2, code),
         title_ru = COALESCE($3, title_ru),
         title_en = COALESCE($4, title_en)
       WHERE id = $1
       RETURNING *`,
      [id, code, title_ru, title_en]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Жанр не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/genres/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM genres WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ==================== RELATIONS ====================

router.put('/films/:filmId/relations', requireAdmin, async (req, res, next) => {
  try {
    const { filmId } = req.params;
    const { actors, characterIds, genreIds } = req.body;

    // Удаляем старые связи
    await db.query('DELETE FROM film_actors WHERE film_id = $1', [filmId]);
    await db.query('DELETE FROM film_characters WHERE film_id = $1', [filmId]);
    await db.query('DELETE FROM film_genres WHERE film_id = $1', [filmId]);

    // Добавляем актёров
    if (actors && actors.length > 0) {
      for (const a of actors) {
        await db.query(
          `INSERT INTO film_actors (film_id, actor_id, role_name, is_main)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (film_id, actor_id) DO UPDATE SET role_name = $3, is_main = $4`,
          [filmId, a.actorId, a.roleName, a.isMain || false]
        );
      }
    }

    // Добавляем персонажей
    if (characterIds && characterIds.length > 0) {
      for (const charId of characterIds) {
        await db.query(
          `INSERT INTO film_characters (film_id, character_id, importance)
           VALUES ($1, $2, 'main')
           ON CONFLICT (film_id, character_id) DO NOTHING`,
          [filmId, charId]
        );
      }
    }

    // Добавляем жанры
    if (genreIds && genreIds.length > 0) {
      for (const genreId of genreIds) {
        await db.query(
          `INSERT INTO film_genres (film_id, genre_id)
           VALUES ($1, $2)
           ON CONFLICT DO NOTHING`,
          [filmId, genreId]
        );
      }
    }

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// Получить все сущности для выбора
router.get('/all-actors', requireAdmin, async (req, res, next) => {
  try {
    const result = await db.query('SELECT id, name_ru, name_en FROM actors ORDER BY name_ru');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/all-characters', requireAdmin, async (req, res, next) => {
  try {
    const result = await db.query('SELECT id, name FROM characters ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/all-genres', requireAdmin, async (req, res, next) => {
  try {
    const result = await db.query('SELECT id, code, title_ru, title_en FROM genres ORDER BY title_ru');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/all-films', requireAdmin, async (req, res, next) => {
  try {
    const result = await db.query('SELECT id, title_ru, title_en FROM films ORDER BY release_year DESC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
