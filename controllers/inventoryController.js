const InventoryModel = require('../models/inventoryModel');

const inventoryController = {
  // GET /api/admin/inventory
  async list(req, res) {
    try {
      const items = await InventoryModel.findAll();
      return res.json(items);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // GET /api/admin/inventory/low-stock
  async lowStock(req, res) {
    try {
      const items = await InventoryModel.findLowStock();
      return res.json(items);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // POST /api/admin/inventory
  async create(req, res) {
    try {
      const { ingredientName, quantity, unit, lowStockThreshold } = req.body;
      if (!ingredientName) {
        return res.status(400).json({ error: 'ingredientName est requis.' });
      }
      const item = await InventoryModel.create({ ingredientName, quantity, unit, lowStockThreshold });
      return res.status(201).json(item);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // PUT /api/admin/inventory/:id
  async updateQuantity(req, res) {
    try {
      const { quantity } = req.body;
      if (quantity === undefined) {
        return res.status(400).json({ error: 'quantity est requis.' });
      }
      const item = await InventoryModel.updateQuantity(req.params.id, quantity);
      return res.json(item);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // DELETE /api/admin/inventory/:id
  async remove(req, res) {
    try {
      await InventoryModel.remove(req.params.id);
      return res.json({ message: 'Ingrédient supprimé.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  }
};

module.exports = inventoryController;
