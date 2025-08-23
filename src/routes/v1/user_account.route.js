const express = require('express');
const router = express.Router();
const validateToken = require('../../middleware/auth');
const userController = require('../../controllers/user_account.controller');

router.post('/register', validateToken, userController.register);
router.post('/login', userController.login);
router.post('/user-list', validateToken, userController.getAllUsers); 
router.put('/user-update/:userId', validateToken, userController.updateUserdDetails); 
router.put('/user-status/:userId', validateToken, userController.updateStatus); 
router.post('/create-menu', validateToken, userController.createAllMenuBar);
router.post('/create-usertype', validateToken, userController.userTypeMaster);
router.post('/activity-logs', validateToken, userController.getActivityLogs);
router.post('/userinfo',validateToken, userController.getSingleUser);
router.post('/getuserlist',validateToken, userController.getallUserListbyParent);


module.exports = router;
