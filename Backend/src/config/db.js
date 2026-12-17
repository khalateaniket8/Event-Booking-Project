const mongoose = require('mongoose');

const connectDB = async() => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('DataBase is connected successfully');
};

module.exports = connectDB;
