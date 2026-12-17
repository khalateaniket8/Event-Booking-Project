
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOtpEmail = async (email, otp, type) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Your OTP Code",
            text: `Your OTP code is ${otp}. Please use it to verify your ${type}.`
        };

        const info = await transporter.sendMail(mailOptions);

        return info;

    } catch (error) {
        console.error("Error sending OTP email:", error.message);
        throw error;
    }
};

module.exports = { sendOtpEmail };


