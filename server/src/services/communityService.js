const { getModels } = require('../models/registry');
const { sanitizeText, validatePostPayload } = require('../utils/validationUtils');

class CommunityService {
  constructor(postModel = null) {
    this._postModel = postModel;
  }

  get CommunityPost() {
    return this._postModel || getModels().CommunityPost;
  }

  async listPosts(tag) {
    const query = tag && tag !== 'All' ? { tag } : {};
    return this.CommunityPost.find(query).sort({ createdAt: -1 });
  }

  async createPost(payload, user) {
    const check = validatePostPayload(payload);
    if (!check.valid) {
      const err = new Error('Post validation failed');
      err.statusCode = 400;
      err.errors = check.errors;
      throw err;
    }

    return this.CommunityPost.create({
      title: sanitizeText(payload.title, 140),
      tag: payload.tag || 'Question',
      location: sanitizeText(payload.location || 'General', 120),
      content: sanitizeText(payload.content, 1200),
      authorId: user.id,
      authorName: user.name
    });
  }

  async updatePost(postId, payload, user) {
    const post = await this.CommunityPost.findById(postId);
    if (!post) {
      const err = new Error('Community post not found');
      err.statusCode = 404;
      throw err;
    }

    const isAuthor = post.authorId.toString() === user.id;
    if (!isAuthor && user.role !== 'admin') {
      const err = new Error('You can only edit your own community posts');
      err.statusCode = 403;
      throw err;
    }

    const merged = {
      title: payload.title !== undefined ? payload.title : post.title,
      content: payload.content !== undefined ? payload.content : post.content
    };
    const check = validatePostPayload(merged);
    if (!check.valid) {
      const err = new Error('Post validation failed');
      err.statusCode = 400;
      err.errors = check.errors;
      throw err;
    }

    post.title = sanitizeText(merged.title, 140);
    post.content = sanitizeText(merged.content, 1200);
    if (payload.tag) post.tag = payload.tag;
    if (payload.location !== undefined) post.location = sanitizeText(payload.location, 120);

    return post.save();
  }

  async addReply(postId, message, user) {
    const cleanMsg = sanitizeText(message, 500);
    if (cleanMsg.length < 2) {
      const err = new Error('Reply message is too short');
      err.statusCode = 400;
      throw err;
    }

    const post = await this.CommunityPost.findById(postId);
    if (!post) {
      const err = new Error('Community post not found');
      err.statusCode = 404;
      throw err;
    }

    post.replies.push({
      authorId: user.id,
      authorName: user.name,
      message: cleanMsg
    });
    return post.save();
  }

  async deletePost(postId, user) {
    const post = await this.CommunityPost.findById(postId);
    if (!post) {
      const err = new Error('Community post not found');
      err.statusCode = 404;
      throw err;
    }

    const isAuthor = post.authorId.toString() === user.id;
    if (!isAuthor && user.role !== 'admin') {
      const err = new Error('You can only delete your own community posts');
      err.statusCode = 403;
      throw err;
    }

    await this.CommunityPost.findByIdAndDelete(postId);
    return post;
  }
}

module.exports = { CommunityService, communityService: new CommunityService() };
