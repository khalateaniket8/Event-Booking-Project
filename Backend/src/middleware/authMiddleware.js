const jwt = require('jsonwebtoken');
const userModel = require('../model/userModel');

const protect = async(req, res, next) => {
    let token;
    if(req.headers.authorization && req.headers.authorization.startswith('Bearer')){
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await userModel.findById(decoded.id).select('-password');
        next();

        if(!token){
            res.status(403).json({
                message: "token not available"
            })
        };

    } else {
        res.status(500).json({
            message: "server error problem in token"
        })
    };
};

module.exports = {protect};