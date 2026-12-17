const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type:String,
        required: true
    },
    description: {
        type:String,
        required: true
    },
    location: {
        type:String,
        required: true
    },
    date: {
        type:Date,
        required: true
    },
    category: {
        type:String,
        required: true
    },
    totalSeats:{
        type: Number,
        required: true
    },
    availableSeats:{
        type: Number,
        required: true
    },
    ticketPrize: {
        type: Number,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    }
}, {timestamps: true});

const eventModel = mongoose.model("event", eventSchema);

module.exports = eventModel;