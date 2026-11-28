const { communityService } = require('../services/communityService');

async function listPosts(req, res, next) {
  try {
    const posts = await communityService.listPosts(req.query.tag);
    res.status(200).json({ posts });
  } catch (err) {
    next(err);
  }
}

async function createPost(req, res, next) {
  try {
    const post = await communityService.createPost(req.body, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('community:postCreated', post);
    }
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
}

async function updatePost(req, res, next) {
  try {
    const post = await communityService.updatePost(req.params.id, req.body, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('community:postUpdated', post);
    }
    res.status(200).json({ post });
  } catch (err) {
    next(err);
  }
}

async function addReply(req, res, next) {
  try {
    const post = await communityService.addReply(req.params.id, req.body.message, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('community:postUpdated', post);
    }
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const post = await communityService.deletePost(req.params.id, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('community:postDeleted', { id: post._id.toString() });
    }
    res.status(200).json({ message: 'Post deleted', id: post._id.toString() });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPosts,
  createPost,
  updatePost,
  addReply,
  deletePost
};
