const bcrypt = require('bcrypt');
const AdminModel = require('../models/adminModel');

const SALT_ROUNDS = 10;

const authController = {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'name, email et password sont requis.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
      }

      const existing = await AdminModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'Cet email est déjà utilisé.' });
      }

      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      const admin = await AdminModel.create(name, email, passwordHash);

      return res.status(201).json({ message: 'Compte administrateur créé.', admin });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'email et password sont requis.' });
      }

      const admin = await AdminModel.findByEmail(email);
      if (!admin) return res.status(401).json({ error: 'Identifiants invalides.' });

      const match = await bcrypt.compare(password, admin.password_hash);
      if (!match) return res.status(401).json({ error: 'Identifiants invalides.' });

      req.session.adminId = admin.id;

      return res.json({
        message: 'Connexion réussie.',
        admin: { id: admin.id, name: admin.name, email: admin.email }
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  async logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Erreur lors de la déconnexion.' });
      }
      res.clearCookie('connect.sid');
      return res.json({ message: 'Déconnexion réussie.' });
    });
  },

  async me(req, res) {
    try {
      const admin = await AdminModel.findById(req.session.adminId);
      return res.json({ admin });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  }
};

module.exports = authController;
