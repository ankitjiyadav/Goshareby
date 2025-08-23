const express = require('express');
const router = express.Router();
const validateToken = require('../../middleware/auth');
const serviceController = require('../../controllers/service.controller');

router.post('/create-service', validateToken, serviceController.serviceMasterCreate);
router.post('/get-service', validateToken, serviceController.serviceMasterFetch);
router.post('/assign-service', validateToken, serviceController.assignService);
router.put('/assign-service/status/:id', validateToken, serviceController.assignServiceStatus);
router.post('/service-validity/', validateToken, serviceController.assignServiceValidity);
router.post('/service-config-sms', validateToken, serviceController.smsConfigureDetails);
router.post('/balance-transaction', validateToken, serviceController.creditDebitBalance);
router.post('/balance-ledger', validateToken, serviceController.getWalletsByUserId);
router.post('/download-balance-ledger', validateToken, serviceController.downloadLedger);
router.post('/channel-config', validateToken, serviceController.channelConfiguration);
router.post('/fetch-channel-config', validateToken, serviceController.fetchChannelConfiguration);

module.exports = router;
