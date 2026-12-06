const express = require("express");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequestModel = require("../models/connectionRequest");

const userRouter = express.Router();

const SAFE_USER_FIELDS = "firstName lastName photoUrl age gender about skills"

userRouter.get("/user/requests/received", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        
        const requestReceived = await ConnectionRequestModel.find({
            toUserId: loggedInUser._id,
            status: "interested"
        }).populate("fromUserId", SAFE_USER_FIELDS);
        // }).populate("fromUserId", ["firstName", "lastName", "photoUrl", "age", "gender"]);

        res.json({
            message: "User Requests retrieved successfully!",
            data: requestReceived
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        }); 
    }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
    const loggedInUser = req.user;

    const userConnections = await ConnectionRequestModel.find({
        $or: [
            { toUserId: loggedInUser._id,status: "accepted"},
            { fromUserId: loggedInUser._id, status: "accepted"}
        ]
    }).populate("fromUserId", SAFE_USER_FIELDS).populate("toUserId", SAFE_USER_FIELDS)

    if(userConnections.length == 0) {
        return res.json({ message: "No Connections are present!"});
    }

    const filteredData = userConnections.map((connection) => {
        if(connection.fromUserId._id.toString() === loggedInUser._id.toString()) {
            return connection.toUserId;
        }
        return connection.fromUserId;
    });

    res.json({
        message: "Connections retrieved successfully!",
        data: filteredData
    });
});

module.exports = userRouter;