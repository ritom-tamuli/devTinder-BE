const User = require("../models/user")
const jwt = require("jsonwebtoken")


const userAuth = async (req, res, next) => {
    try {
        const { devToken } = req.cookies;
        if(!devToken) {
            return res.status(401).send("Not Authorized. Invalid Token!");
        }
        const decodedObj = await jwt.verify(devToken, "secretdevtindertoken123@");

        const user =await User.findById(decodedObj._id);
        if(!user) {
            throw new Error("User not found");
        }

        //attaching the found user in the req obect
        req.user = user;
        next();
    } catch (error) {
        res.status(400).send("Error: " + error.message);
    }

};


module.exports = {
    userAuth
};