// Скрипт для создания администратора
// Запуск: node create-admin.js

require('dotenv').config();
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function createAdmin() {
  const username = 'admin';
  const email = 'admin@tarantino.local';
  const password = 'admin123';
  
  try {
    // Генерируем хеш пароля
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Создаём администратора
    await pool.query(`
      INSERT INTO users (username, email, password_hash, role)
      VALUES ($1, $2, $3, 'admin')
      ON CONFLICT (username) DO UPDATE SET password_hash = $3
    `, [username, email, passwordHash]);
    
    console.log('✅ Администратор создан!');
    console.log(`   Логин: ${username}`);
    console.log(`   Пароль: ${password}`);
    console.log('');
    console.log('⚠️  Не забудьте сменить пароль в продакшене!');
  } catch (err) {
    console.error('❌ Ошибка:', err.message);
  } finally {
    await pool.end();
  }
}

createAdmin();
