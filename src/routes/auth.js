const User = require("../models/user");
const { validateSignUpData } = require("../utils/validation");
const bcrypt = require("bcrypt");
const validator = require("validator");

const express = require("express");

const authRouter = express.Router();

//signup new user
authRouter.post("/signup", async (req, res) => {

    const { firstName, lastName, emailId, password } = req.body;
    try{
        // Validation of data
        validateSignUpData(req);
        // Encrypt the password
        const passwordHash = await bcrypt.hash(password, 10);
        // Creating new instance of the User Model
        const user = new User({
            firstName,
            lastName,
            emailId,
            password: passwordHash
        });

        await user.save();
        const token = await user.getJWT();
        // jwt expires in value - 10 ~ 10sec, "10" ~ 10ms, "1d", "1h", etc
        res.cookie("devToken", token, { expires: new Date(Date.now() + 24 * 3600000) } ); //24hr expiry
        res.json({
            message: "User Signed up successfully!!",
            data: user
        });
    } catch (err) {
        res.status(400).send("Error signing up the user: " + err.message);
    }

});

// login user
authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;
        if(!validator.isEmail(emailId)) {
            throw new Error("Invalid Email!")
        }
        const user = await User.findOne({ emailId: emailId });
        if(!user) {
            throw new Error("Invalid credentials!");
        }
        const isPasswordValid = await user.validatePassword(password);
        if(isPasswordValid) {
            //creating a jwt - logic moved to schema handler
            const token = await user.getJWT();
            // jwt expires in value - 10 ~ 10sec, "10" ~ 10ms, "1d", "1h", etc
            res.cookie("devToken", token, { expires: new Date(Date.now() + 24 * 3600000) } ); //24hr expiry
            res.json({
                message: "Login Successfull!",
                data: user
            });
        } 
        else {
            throw new Error("Invalid credentials!");
        }
    } catch (error) {
        res.status(400).send(error.message);
    }
});

authRouter.post("/logout", (req, res) => {
    res.cookie("devToken", null, {
        expires: new Date(0)
    })
    .send("Logged Out Successfully!")
});

module.exports = authRouter;