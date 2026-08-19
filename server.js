require('dotenv').config();
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'change_this_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24h
  }
}));

app.use('/api/admin', authRoutes);
app.use('/api', restaurantRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée.' });
});

app.listen(PORT, () => {
  console.log(`✅ Restaurant Management System démarré sur http://localhost:${PORT}`);
});
