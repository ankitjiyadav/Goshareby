const express = require('express');
const router = express.Router();
const walletLedgerController = require('../../controllers/walletLedgerController');
const auth = require("../../middleware/walletLedger");




router.post("/add",auth, walletLedgerController.addTransaction);
router.get("/ledger/:user_id",auth, walletLedgerController.getLedger);
router.get("/balance/:user_id",auth, walletLedgerController.getBalance);
   


module.exports = router;

