require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const filmsRouter = require('./routes/films');
const actorsRouter = require('./routes/actors');
const charactersRouter = require('./routes/characters');
const quotesRouter = require('./routes/quotes');
const genresRouter = require('./routes/genres');
const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/films', filmsRouter);
app.use('/api/actors', actorsRouter);
app.use('/api/characters', charactersRouter);
app.use('/api/quotes', quotesRouter);
app.use('/api/genres', genresRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res, next) => {
  res.status(404).json({ error: 'Not Found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tarantino Films Server running on port ${PORT}`);
});
