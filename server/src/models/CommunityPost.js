const mongoose = require('mongoose');

const replySchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    authorName: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const communityPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140
    },
    tag: {
      type: String,
      enum: ['Sighting', 'Tip', 'Success Story', 'Question'],
      default: 'Question'
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'General'
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    authorName: {
      type: String,
      required: true
    },
    replies: [replySchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('CommunityPost', communityPostSchema);
