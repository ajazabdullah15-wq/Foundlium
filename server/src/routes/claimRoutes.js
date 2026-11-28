const express = require('express');
const claimController = require('../controllers/claimController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', requireAuth, claimController.listClaims);
router.post('/', requireAuth, claimController.createClaim);
router.put('/:id', requireAuth, claimController.updateClaimStatus);
router.delete('/:id', requireAuth, claimController.deleteClaim);

module.exports = router;
