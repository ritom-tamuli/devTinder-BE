const express = require("express");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequestModel = require("../models/connectionRequest");

const userRouter = express.Router();

userRouter.get("/user/requests/received", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        
        const requestReceived = await ConnectionRequestModel.find({
            toUserId: loggedInUser._id,
            status: "interested"
        }).populate("fromUserId", "firstName lastName photoUrl age gender")
        // }).populate("fromUserId", ["firstName", "lastName", "photoUrl", "age", "gender"])

        res.json({
            message: "User Requests retrieved successfully!",
            data: requestReceived
        })
    } catch (error) {
        res.status(400).json({
            message: error.message
        }); 
    }
});

module.exports = userRouter;