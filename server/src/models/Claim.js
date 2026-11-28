const mongoose = require('mongoose');
const { ALLOWED_CLAIM_STATUSES } = require('../utils/validationUtils');

const claimSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },
    claimantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    claimantName: {
      type: String,
      required: true
    },
    proofDetails: {
      type: String,
      required: true,
      trim: true,
      maxlength: 800
    },
    contactInfo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    status: {
      type: String,
      enum: ALLOWED_CLAIM_STATUSES,
      default: 'pending'
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Claim', claimSchema);
