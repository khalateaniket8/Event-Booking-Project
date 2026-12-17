const express = require('express');
const userModel = require('../model/userModel');
const bcrypt = require('bcryptjs');
const { sendOtpEmail } = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');
const otpModel = require('../model/otpModel');

const generateToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: "30d"});
}

const userRegister = async(req, res) => {
    try{
    //data 
    const {email, name , password} = req.body;

    //find email 
    const IsEmailAlreadyExist = await userModel.findOne({email});

    //check email
    if(IsEmailAlreadyExist){
        return res.status(409).json({
            message: "email already exists"
        });
    };

    //password 
    const salt = await bcrypt.genSalt(10);
    const HashedPassword = await bcrypt.hash(password, salt);

    //user create 
    const user = await userModel.create({
        name,
        email,
        password: HashedPassword
    });

    //otp 
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await otpModel.create({
        email,
        otp,
        action: "accountVerification"
    });

    const message = `welcome to the event booking ${name}! your OTP for registeration is ${otp}, Plz visit again here`;

    await sendOtpEmail(email, "registration Otp ", message);

    res.status(201).json({
        message: "user Registration successfully, plz verify otp",
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken({id:user.id})
    });
    }catch(error){
        res.status(403).json({
            message: "register error"
        });
    };
};

const userLogin = async(req, res) => {
    try{
        //data
    const {email, password} = req.body;
    
    //user check email 
    const user = await userModel.findOne({email});

  if(!user) {
    res.status(401).json({
        message: "Email Not Exists"
    });
  };

  const IsMatch = await bcrypt.compare(password, user.password);
  if(!IsMatch){
    res.json({
        message: "Password not valid"
    })
  };

  if(!user.isVerified){
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await otpModel.create({email, otp, action: 'accountVerification'});

    await sendOtpEmail(
        email,
        "Account verification Otp",
        `your otp is ${otp}`
    );

    return res.status(403).json({
        message: "please verify your account . OPT sent."
    });
  }
  res.status(200).json({
    message: "user login successfully",
    _id: user._id,
    name: user.name,
    email: user.email,
    token: generateToken({id: user._id})
  });
} catch(error){
        res.status(500).json({
            message: "server error"
        })
    };
};

const verifyOtp = async(req, res) => {
    const {email, otp} = req.body;

    const otpRecored = await otpModel.findOne({email, otp, action: 'accountVerification'});

    if(!otpRecored){
        res.status(400).json({
            message: 'Invalid or expired otp'
        })
    };

    const user = await userModel.findOneAndUpdate({email}, {isVerified: true});

    await otpModel.deleteMany({email, action: 'accountVerification'});
    res.json({
        message: "Account verification successfully, you can log in",
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role)
    })
}

module.exports = {userRegister, userLogin, verifyOtp};



