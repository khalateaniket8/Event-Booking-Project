const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    action: {
        type: String,
        enum: ['accountVerification', 'eventBooking'],
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300  // 5 min 
    }
});

const otpModel = mongoose.model("otp", otpSchema);

module.exports = otpModel;
