const MenuItemModel = require('../models/menuItemModel');

const menuItemController = {
  // GET /api/menu (public - uniquement les plats disponibles)
  async listPublic(req, res) {
    try {
      const items = await MenuItemModel.findAll({ onlyAvailable: true });
      return res.json(items);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // GET /api/admin/menu (admin - tous les plats)
  async listAdmin(req, res) {
    try {
      const items = await MenuItemModel.findAll();
      return res.json(items);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // POST /api/admin/menu
  async create(req, res) {
    try {
      const { name, description, category, price, isAvailable } = req.body;
      if (!name || price === undefined) {
        return res.status(400).json({ error: 'name et price sont requis.' });
      }
      const item = await MenuItemModel.create({ name, description, category, price, isAvailable });
      return res.status(201).json(item);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // PUT /api/admin/menu/:id
  async update(req, res) {
    try {
      const existing = await MenuItemModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Plat introuvable.' });

      const {
        name = existing.name,
        description = existing.description,
        category = existing.category,
        price = existing.price,
        isAvailable = existing.is_available
      } = req.body;

      const updated = await MenuItemModel.update(req.params.id, {
        name, description, category, price, isAvailable
      });
      return res.json(updated);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // DELETE /api/admin/menu/:id
  async remove(req, res) {
    try {
      await MenuItemModel.remove(req.params.id);
      return res.json({ message: 'Plat supprimé.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  }
};

module.exports = menuItemController;
