
const bookingModel = require('../model/bookingModel');
const otpModel = require('../model/otpModel');
const eventModel = require('../model/eventModel');
const { sendOtpEmail } = require('../utils/sendEmail');

// Generate 6 digit OTP
const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};


// =====================================
// SEND BOOKING OTP
// =====================================
exports.sendOtpBooking = async (req, res) => {
    try {
        const email = req.user?.email || req.body.email;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const otp = generateOtp();

        // Delete old OTP
        await otpModel.findOneAndDelete({
            email,
            action: 'eventBooking'
        });

        // Create new OTP
        await otpModel.create({
            email,
            otp,
            action: 'eventBooking'
        });

        // Send OTP email
        await sendOtpEmail(email, otp, 'eventBooking');

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });

    } catch (error) {
        console.log("Send OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "OTP sending failed"
        });
    }
};


// =====================================
// CREATE EVENT BOOKING
// =====================================
exports.bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;
        const email = req.user.email;

        if (!eventId || !otp) {
            return res.status(400).json({
                message: "Event ID and OTP are required"
            });
        }

        // Verify OTP
        const otpRecord = await otpModel.findOne({
            email,
            otp,
            action: 'eventBooking'
        });

        if (!otpRecord) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        // Find event
        const event = await eventModel.findById(eventId);

        if (!event) {
            return res.status(404).json({
                message: "Event not available"
            });
        }

        // Check available seats
        if (event.availableSeats <= 0) {
            return res.status(400).json({
                message: "Seats not available"
            });
        }

        // Check existing booking
        const existingBooking = await bookingModel.findOne({
            eventId,
            userId: req.user._id
        });

        if (existingBooking) {
            return res.status(409).json({
                message: "Event already booked"
            });
        }

        // Create booking
        const booking = await bookingModel.create({
            userId: req.user._id,
            eventId,
            amount: event.ticketPrice,
            status: 'pending',
            paymentStatus: 'non_paid'
        });

        // Delete used OTP
        await otpModel.deleteMany({
            email,
            action: 'eventBooking'
        });

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        console.log("Book Event Error:", error);

        return res.status(500).json({
            success: false,
            message: "Booking creation failed"
        });
    }
};


// =====================================
// GET MY BOOKINGS
// =====================================
exports.getMyBooking = async (req, res) => {
    try {
        const bookings = await bookingModel
            .find({ userId: req.user._id })
            .populate('eventId');

        return res.status(200).json({
            success: true,
            bookings
        });

    } catch (error) {
        console.log("Get My Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch bookings"
        });
    }
};


// =====================================
// CONFIRM BOOKING
// =====================================
exports.confirmBooking = async (req, res) => {
    try {
        const { paymentStatus } = req.body;

        if (!['paid', 'non_paid'].includes(paymentStatus)) {
            return res.status(400).json({
                message: "Invalid payment status"
            });
        }

        // Find booking
        const booking = await bookingModel
            .findById(req.params.id)
            .populate('eventId');

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Check already confirmed
        if (booking.status === 'confirmed') {
            return res.status(400).json({
                message: "Booking is already confirmed"
            });
        }

        const event = booking.eventId;

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.availableSeats <= 0) {
            return res.status(400).json({
                message: "Seats are not available"
            });
        }

        // Update booking
        booking.status = 'confirmed';
        booking.paymentStatus = paymentStatus;

        await booking.save();

        // Update available seats
        event.availableSeats -= 1;
        await event.save();

        return res.status(200).json({
            success: true,
            message: "Booking confirmed successfully",
            booking
        });

    } catch (error) {
        console.log("Confirm Booking Error:", error);

        return res.status(500).json({
            message: "Booking confirmation failed"
        });
    }
};


// =====================================
// DELETE / CANCEL BOOKING
// =====================================
exports.deleteBooking = async (req, res) => {
    try {
        const booking = await bookingModel.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Check booking ownership
        if (
            booking.userId.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "You are not allowed to cancel this booking"
            });
        }

        if (booking.status !== 'confirmed') {
            return res.status(400).json({
                message: "Only confirmed bookings can be cancelled"
            });
        }

        const event = await eventModel.findById(booking.eventId);

        if (event) {
            event.availableSeats += 1;
            await event.save();
        }

        await booking.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully"
        });

    } catch (error) {
        console.log("Delete Booking Error:", error);

        return res.status(500).json({
            message: "Booking cancellation failed"
        });
    }
};
