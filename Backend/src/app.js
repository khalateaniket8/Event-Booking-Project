const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/authRouter');
const eventRouter = require('./routes/eventRouter');
const bookingRouter = require('./routes/bookingRouter');

const app = express();

app.use(express.json());
app.use(cors());
app.use('/api/auth', authRouter);
app.use('/api/event', eventRouter);
app.use('/api/bookings', bookingRouter);

module.exports = app;

