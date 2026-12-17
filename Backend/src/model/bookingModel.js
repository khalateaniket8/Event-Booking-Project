const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    },
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'event'
    },
    status: {
        type:String,
        enum: ['pending', 'cancelled', 'confirmed'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['paid', 'non_paid'],
        default: 'non_paid'
    },
    amount: {
        type: Number,
        required: true
    }
}, {timestamps: true});

const bookingModel = mongoose.model("booking", bookingSchema);

module.exports = bookingModel;