const express = require('express');
const router = express.Router();
const {userRegister, userLogin, verifyOtp} = require('../controller/authController');

router.post('/register',userRegister);
router.post('/login',userLogin);
router.post('verify-otp', verifyOtp);

module.exports = router;

