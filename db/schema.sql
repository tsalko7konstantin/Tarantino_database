-- Schema for Quentin Tarantino Films Database
-- База данных фильмов Квентина Тарантино

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== ОСНОВНЫЕ ТАБЛИЦЫ ====================

-- Фильмы
CREATE TABLE IF NOT EXISTS films (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_ru TEXT NOT NULL,
    title_en TEXT,
    release_year INTEGER NOT NULL,
    synopsis TEXT,
    poster_url TEXT,
    trailer_url TEXT,
    runtime_minutes INTEGER,
    rating NUMERIC(3,1),
    age_rating TEXT,
    budget BIGINT,
    box_office BIGINT,
    tagline TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Актёры
CREATE TABLE IF NOT EXISTS actors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ru TEXT NOT NULL,
    name_en TEXT,
    biography TEXT,
    birth_date DATE,
    country TEXT,
    photo_url TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Персонажи
CREATE TABLE IF NOT EXISTS characters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Культовые цитаты (фишка фильмов Тарантино)
CREATE TABLE IF NOT EXISTS quotes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    text_ru TEXT NOT NULL,
    text_en TEXT,
    film_id UUID REFERENCES films(id) ON DELETE CASCADE,
    character_id UUID REFERENCES characters(id) ON DELETE SET NULL,
    scene_description TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Жанры
CREATE TABLE IF NOT EXISTS genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    title_ru TEXT NOT NULL,
    title_en TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- ==================== СВЯЗУЮЩИЕ ТАБЛИЦЫ ====================

-- Актёры в фильмах
CREATE TABLE IF NOT EXISTS film_actors (
    film_id UUID REFERENCES films(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES actors(id) ON DELETE CASCADE,
    role_name TEXT,
    is_main BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (film_id, actor_id)
);

-- Персонажи в фильмах
CREATE TABLE IF NOT EXISTS film_characters (
    film_id UUID REFERENCES films(id) ON DELETE CASCADE,
    character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES actors(id) ON DELETE SET NULL,
    importance TEXT CHECK (importance IN ('main', 'supporting', 'cameo')),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (film_id, character_id)
);

-- Жанры фильмов
CREATE TABLE IF NOT EXISTS film_genres (
    film_id UUID REFERENCES films(id) ON DELETE CASCADE,
    genre_id UUID REFERENCES genres(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (film_id, genre_id)
);

-- ==================== ПОЛЬЗОВАТЕЛИ И СЕССИИ ====================

-- Пользователи (для админ-панели)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Сессии
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- ==================== ИНДЕКСЫ ====================

CREATE INDEX IF NOT EXISTS idx_films_release_year ON films(release_year);
CREATE INDEX IF NOT EXISTS idx_films_title ON films(title_ru);
CREATE INDEX IF NOT EXISTS idx_actors_name ON actors(name_ru);
CREATE INDEX IF NOT EXISTS idx_characters_name ON characters(name);
CREATE INDEX IF NOT EXISTS idx_quotes_film ON quotes(film_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
