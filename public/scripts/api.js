// API helper module
const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers
    },
    ...options
  };
  
  const response = await fetch(`${API_BASE}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Ошибка сервера' }));
    throw new Error(error.error || 'Ошибка запроса');
  }
  
  return response.json();
}

export const api = {
  // Films
  getFilms: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/films${query ? `?${query}` : ''}`);
  },
  getFilm: (id) => request(`/films/${id}`),
  
  // Actors
  getActors: () => request('/actors'),
  getActor: (id) => request(`/actors/${id}`),
  
  // Characters
  getCharacters: () => request('/characters'),
  getCharacter: (id) => request(`/characters/${id}`),
  
  // Quotes
  getQuotes: (filmId) => request(`/quotes${filmId ? `?film_id=${filmId}` : ''}`),
  getRandomQuote: () => request('/quotes/random'),
  
  // Genres
  getGenres: () => request('/genres'),
  
  // Auth
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  
  // Admin
  admin: {
    // Films
    createFilm: (data) => request('/admin/films', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    updateFilm: (id, data) => request(`/admin/films/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    deleteFilm: (id) => request(`/admin/films/${id}`, { method: 'DELETE' }),
    
    // Actors
    createActor: (data) => request('/admin/actors', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    updateActor: (id, data) => request(`/admin/actors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    deleteActor: (id) => request(`/admin/actors/${id}`, { method: 'DELETE' }),
    
    // Characters
    createCharacter: (data) => request('/admin/characters', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    updateCharacter: (id, data) => request(`/admin/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    deleteCharacter: (id) => request(`/admin/characters/${id}`, { method: 'DELETE' }),
    
    // Quotes
    createQuote: (data) => request('/admin/quotes', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    updateQuote: (id, data) => request(`/admin/quotes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    deleteQuote: (id) => request(`/admin/quotes/${id}`, { method: 'DELETE' }),
    
    // Genres
    createGenre: (data) => request('/admin/genres', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    updateGenre: (id, data) => request(`/admin/genres/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    deleteGenre: (id) => request(`/admin/genres/${id}`, { method: 'DELETE' }),
    
    // Relations
    updateFilmRelations: (filmId, data) => request(`/admin/films/${filmId}/relations`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    
    // Lists
    getAllActors: () => request('/admin/all-actors'),
    getAllCharacters: () => request('/admin/all-characters'),
    getAllGenres: () => request('/admin/all-genres'),
    getAllFilms: () => request('/admin/all-films')
  }
};

export function isLoggedIn() {
  return !!localStorage.getItem('token');
}

export function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function isAdmin() {
  const user = getUser();
  return user && user.role === 'admin';
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
