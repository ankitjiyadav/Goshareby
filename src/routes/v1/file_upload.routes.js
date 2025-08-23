const express = require('express');
const router = express.Router();
const validateToken = require('../../middleware/auth');
const upload = require('../../middleware/fileUpload'); 
const fileUploadController = require('../../controllers/file_upload.controller');

router.post('/upload', validateToken, upload.single('file'), fileUploadController.uploadFile);


module.exports = router;
