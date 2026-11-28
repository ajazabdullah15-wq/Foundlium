const { getModels } = require('../models/registry');
const {
  ALLOWED_CLAIM_STATUSES,
  sanitizeText,
  validateClaimPayload
} = require('../utils/validationUtils');

class ClaimService {
  constructor(claimModel = null, itemModel = null) {
    this._claimModel = claimModel;
    this._itemModel = itemModel;
  }

  get Claim() {
    return this._claimModel || getModels().Claim;
  }

  get Item() {
    return this._itemModel || getModels().Item;
  }

  async listClaimsForUser(user) {
    if (user.role === 'admin') {
      return this.Claim.find().populate('itemId').sort({ createdAt: -1 });
    }

    const userItems = await this.Item.find({ reportedBy: user.id }).select('_id');
    const ownedItemIds = userItems.map((i) => i._id);

    return this.Claim.find({
      $or: [{ claimantId: user.id }, { itemId: { $in: ownedItemIds } }]
    })
      .populate('itemId')
      .sort({ createdAt: -1 });
  }

  async createClaim(payload, user) {
    const check = validateClaimPayload(payload);
    if (!check.valid) {
      const err = new Error('Claim validation failed');
      err.statusCode = 400;
      err.errors = check.errors;
      throw err;
    }

    const item = await this.Item.findById(payload.itemId);
    if (!item) {
      const err = new Error('Referenced item not found');
      err.statusCode = 404;
      throw err;
    }

    if (item.reportedBy.toString() === user.id) {
      const err = new Error('You cannot submit a claim on your own reported item');
      err.statusCode = 400;
      throw err;
    }

    const claim = await this.Claim.create({
      itemId: item._id,
      claimantId: user.id,
      claimantName: user.name,
      proofDetails: sanitizeText(payload.proofDetails, 800),
      contactInfo: sanitizeText(payload.contactInfo, 150),
      status: 'pending'
    });

    return this.Claim.findById(claim._id).populate('itemId');
  }

  async updateClaimStatus(claimId, { status, resolutionNote }, user) {
    if (!ALLOWED_CLAIM_STATUSES.includes(status)) {
      const err = new Error('Invalid claim status');
      err.statusCode = 400;
      throw err;
    }

    const claim = await this.Claim.findById(claimId).populate('itemId');
    if (!claim) {
      const err = new Error('Claim not found');
      err.statusCode = 404;
      throw err;
    }

    const isItemOwner = claim.itemId && claim.itemId.reportedBy.toString() === user.id;
    if (!isItemOwner && user.role !== 'admin') {
      const err = new Error('Only the item reporter or an admin can update claim status');
      err.statusCode = 403;
      throw err;
    }

    claim.status = status;
    if (resolutionNote !== undefined) {
      claim.resolutionNote = sanitizeText(resolutionNote, 300);
    }
    await claim.save();

    if (claim.itemId) {
      if (status === 'approved') {
        await this.Item.findByIdAndUpdate(claim.itemId._id, { status: 'claimed' });
      } else if (status === 'returned') {
        await this.Item.findByIdAndUpdate(claim.itemId._id, { status: 'resolved' });
      }
    }

    return this.Claim.findById(claim._id).populate('itemId');
  }

  async deleteClaim(claimId, user) {
    const claim = await this.Claim.findById(claimId);
    if (!claim) {
      const err = new Error('Claim not found');
      err.statusCode = 404;
      throw err;
    }

    const isClaimant = claim.claimantId.toString() === user.id;
    if (!isClaimant && user.role !== 'admin') {
      const err = new Error('Only the claimant or an admin can withdraw this claim');
      err.statusCode = 403;
      throw err;
    }

    await this.Claim.findByIdAndDelete(claimId);
    return claim;
  }
}

module.exports = { ClaimService, claimService: new ClaimService() };
