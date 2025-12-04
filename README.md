# Фильмы Квентина Тарантино

База знаний о фильмах легендарного режиссёра Квентина Тарантино.

## Технологии

- **Frontend**: HTML, CSS, JavaScript (ES Modules)
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL

## Особенности

- Гранжевый ретро-дизайн в стиле 70-х годов
- Полная фильмография Тарантино
- Информация об актёрах и персонажах
- Культовые цитаты из фильмов
- Админ-панель для управления контентом

## Структура базы данных

### Основные таблицы:
1. **films** - фильмы
2. **actors** - актёры
3. **characters** - персонажи
4. **quotes** - цитаты
5. **genres** - жанры

### Связующие таблицы:
- **film_actors** - связь фильмов и актёров
- **film_characters** - связь фильмов и персонажей
- **film_genres** - связь фильмов и жанров

### Системные таблицы:
- **users** - пользователи
- **sessions** - сессии

## Установка

### 1. Установите зависимости

```bash
npm install
```

### 2. Настройте базу данных

Создайте базу данных PostgreSQL:

```sql
CREATE DATABASE tarantino_db;
```

### 3. Настройте переменные окружения

Отредактируйте файл `.env`:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/tarantino_db
PGPASSWORD=YOUR_PASSWORD
```

### 4. Создайте таблицы и заполните данными

```bash
# Выполните SQL файлы через pgAdmin или psql:
# 1. db/schema.sql - создание таблиц
# 2. db/seed.sql - заполнение данными
```

### 5. Запустите сервер

```bash
npm run dev
```

Сайт будет доступен по адресу: http://localhost:3000

## Админ-панель

Для входа в админ-панель перейдите на `/login.html`.

**Важно**: После первого запуска создайте администратора через SQL:

```sql
-- Пароль: admin123
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@example.com', '$2b$10$YourHashHere', 'admin');
```

Для генерации хеша пароля используйте bcrypt в Node.js:

```javascript
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('your_password', 10);
console.log(hash);
```

## Структура проекта

```
tarantino/
├── db/
│   ├── schema.sql      # Схема БД
│   └── seed.sql        # Начальные данные
├── public/
│   ├── assets/         # Изображения
│   ├── scripts/        # JavaScript
│   ├── styles/         # CSS
│   ├── index.html      # Главная
│   ├── film.html       # Страница фильма
│   ├── login.html      # Вход
│   └── admin.html      # Админ-панель
├── server/
│   ├── routes/         # API маршруты
│   ├── db.js           # Подключение к БД
│   └── index.js        # Точка входа
├── .env                # Конфигурация
└── package.json
```

## API Endpoints

### Публичные:
- `GET /api/films` - список фильмов
- `GET /api/films/:id` - информация о фильме
- `GET /api/actors` - список актёров
- `GET /api/characters` - список персонажей
- `GET /api/quotes` - список цитат
- `GET /api/quotes/random` - случайная цитата
- `GET /api/genres` - список жанров

### Авторизация:
- `POST /api/auth/login` - вход
- `POST /api/auth/logout` - выход
- `GET /api/auth/me` - текущий пользователь

### Админ (требуется авторизация):
- `POST/PUT/DELETE /api/admin/films`
- `POST/PUT/DELETE /api/admin/actors`
- `POST/PUT/DELETE /api/admin/characters`
- `POST/PUT/DELETE /api/admin/quotes`
- `POST/PUT/DELETE /api/admin/genres`

## Лицензия

MIT
