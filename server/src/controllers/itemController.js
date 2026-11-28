const { itemService } = require('../services/itemService');

async function listItems(req, res, next) {
  try {
    const items = await itemService.listItems(req.query);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
}

async function getStats(_req, res, next) {
  try {
    const stats = await itemService.getStats();
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
}

async function getItemById(req, res, next) {
  try {
    const item = await itemService.getItemById(req.params.id);
    res.status(200).json({ item });
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const item = await itemService.createItem(req.body, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('item:created', item);
    }
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const item = await itemService.updateItem(req.params.id, req.body, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('item:updated', item);
    }
    res.status(200).json({ item });
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const item = await itemService.deleteItem(req.params.id, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('item:deleted', { id: item._id.toString() });
    }
    res.status(200).json({ message: 'Item deleted', id: item._id.toString() });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listItems,
  getStats,
  getItemById,
  createItem,
  updateItem,
  deleteItem
};
