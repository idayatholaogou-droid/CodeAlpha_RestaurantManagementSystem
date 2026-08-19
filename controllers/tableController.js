const TableModel = require('../models/tableModel');

const tableController = {
  // GET /api/tables (public)
  async list(req, res) {
    try {
      const tables = await TableModel.findAll();
      return res.json(tables);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // POST /api/admin/tables
  async create(req, res) {
    try {
      const { tableNumber, capacity } = req.body;
      if (!tableNumber) {
        return res.status(400).json({ error: 'tableNumber est requis.' });
      }
      const table = await TableModel.create({ tableNumber, capacity });
      return res.status(201).json(table);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // PUT /api/admin/tables/:id/status
  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const valid = ['available', 'reserved', 'occupied'];
      if (!valid.includes(status)) {
        return res.status(400).json({ error: `status doit être l'un de : ${valid.join(', ')}` });
      }
      const table = await TableModel.updateStatus(req.params.id, status);
      return res.json(table);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // DELETE /api/admin/tables/:id
  async remove(req, res) {
    try {
      await TableModel.remove(req.params.id);
      return res.json({ message: 'Table supprimée.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  }
};

module.exports = tableController;
