const express = require('express');
const communityController = require('../controllers/communityController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', communityController.listPosts);
router.post('/', requireAuth, communityController.createPost);
router.put('/:id', requireAuth, communityController.updatePost);
router.post('/:id/replies', requireAuth, communityController.addReply);
router.delete('/:id', requireAuth, communityController.deletePost);

module.exports = router;
