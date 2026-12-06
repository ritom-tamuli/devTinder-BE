const express = require("express");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequestModel = require("../models/connectionRequest");
const User = require("../models/user");

const userRouter = express.Router();

const SAFE_USER_FIELDS = "firstName lastName photoUrl gender about skills"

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

userRouter.get("/user/feed", userAuth, async (req,res) => {
    try {
        const loggedInUser = req.user;
        let limit = parseInt(req.query.limit) || 10;
        limit = limit > 50 ? 50 : limit;
        const page = parseInt(req.query.page) || 1;
        const skip = (page - 1) * limit;

        const connectionreqs = await ConnectionRequestModel.find({
            $or: [
                { fromUserId: loggedInUser._id },
                { toUserId: loggedInUser._id }
            ]
        }).select(["fromUserId", "toUserId"]);

        const hideIds = new Set();
        connectionreqs.forEach((req) => {
            hideIds.add(req.fromUserId.toString());
            hideIds.add(req.toUserId.toString());
        });
        console.log("Hide Ids - " + Array.from(hideIds));
        // appling negative query
        const feedUsers = await User.find({
            $and: [
                { _id: { $nin: Array.from(hideIds) }},
                { _id: { $ne: loggedInUser._id.toString()}}
            ]
        })
        .select(SAFE_USER_FIELDS)
        .skip(skip)
        .limit(limit);
        
        res.send(feedUsers);
    } catch (error) {
        
    }
});

module.exports = userRouter;