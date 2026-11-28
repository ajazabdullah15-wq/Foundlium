const express = require('express');
const itemController = require('../controllers/itemController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', itemController.listItems);
router.get('/stats', itemController.getStats);
router.get('/:id', itemController.getItemById);
router.post('/', requireAuth, itemController.createItem);
router.put('/:id', requireAuth, itemController.updateItem);
router.delete('/:id', requireAuth, itemController.deleteItem);

module.exports = router;
