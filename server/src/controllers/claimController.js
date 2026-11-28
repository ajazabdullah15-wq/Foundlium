const { claimService } = require('../services/claimService');

async function listClaims(req, res, next) {
  try {
    const claims = await claimService.listClaimsForUser(req.user);
    res.status(200).json({ claims });
  } catch (err) {
    next(err);
  }
}

async function createClaim(req, res, next) {
  try {
    const claim = await claimService.createClaim(req.body, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('claim:created', {
        claimId: claim._id.toString(),
        itemId: claim.itemId._id.toString(),
        itemTitle: claim.itemId.title,
        claimantName: claim.claimantName
      });
    }
    res.status(201).json({ claim });
  } catch (err) {
    next(err);
  }
}

async function updateClaimStatus(req, res, next) {
  try {
    const claim = await claimService.updateClaimStatus(req.params.id, req.body, req.user);
    const io = req.app.get('io');
    if (io) {
      io.emit('claim:updated', {
        claimId: claim._id.toString(),
        status: claim.status,
        itemTitle: claim.itemId ? claim.itemId.title : ''
      });
    }
    res.status(200).json({ claim });
  } catch (err) {
    next(err);
  }
}

async function deleteClaim(req, res, next) {
  try {
    const claim = await claimService.deleteClaim(req.params.id, req.user);
    res.status(200).json({ message: 'Claim withdrawn', id: claim._id.toString() });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listClaims,
  createClaim,
  updateClaimStatus,
  deleteClaim
};
