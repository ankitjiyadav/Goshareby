const express = require ('express');
const router = express.Router();
const walletroutes = require('../../controllers/userWalletController');
const authMiddleware = require('../../middleware/walletLedger');


router.post('/',authMiddleware,walletroutes.createWallet);
router.get('/:user_id',authMiddleware,walletroutes.getWallet);
router.get('/',authMiddleware,walletroutes.getAllWallets);

module.exports = router;
