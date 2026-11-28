const mongoose = require('mongoose');
const {
  ALLOWED_TYPES,
  ALLOWED_CATEGORIES,
  ALLOWED_STATUSES
} = require('../utils/validationUtils');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    type: {
      type: String,
      required: true,
      enum: ALLOWED_TYPES
    },
    category: {
      type: String,
      required: true,
      enum: ALLOWED_CATEGORIES
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    dateOccurred: {
      type: Date,
      default: Date.now
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    contactHint: {
      type: String,
      trim: true,
      maxlength: 150,
      default: 'Message via Foundlium Claims'
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ALLOWED_STATUSES,
      default: 'open'
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reporterName: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

itemSchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Item', itemSchema);
