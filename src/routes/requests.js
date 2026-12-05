const express = require("express");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

const requestRouter = express.Router();

requestRouter.post(
  "/request/send/:status/:toUserId",
  userAuth,
  async (req, res) => {
    try {
      const user = req.user;
      const fromUserId = user._id;
      const { status, toUserId } = req.params;

      // validate status
      const allowedStatus = ["interested", "ignored"];
      const isValidStatus = allowedStatus.includes(status);

      if (!isValidStatus) {
        throw new Error("Status is invalid!");
      }

      // validate if toUserId exists in db
      const toUser = await User.findById(toUserId);
      if (!toUser) {
        throw new Error("Invalid receiver's user id!");
      }
      // validate if connection req already exists either way
      const existingConnectionRequests = await ConnectionRequest.findOne({
        $or: [
          { fromUserId, toUserId },
          { fromUserId: toUserId, toUserId: fromUserId },
        ],
      });
      if (existingConnectionRequests) {
        return res
          .status(400)
          .json({ message: "Connection request already exists" });
      }

      // adding one more validation check at the schema level so that no one can send req to himself.

      const connection = new ConnectionRequest({
        toUserId,
        fromUserId,
        status,
      });

      const data = await connection.save();
      res.json({
        message:
          user.firstName + " " + status + " " + "in" + " " + toUser.firstName,
        data,
      });
    } catch (error) {
      res.status(400).send(error.message);
    }
  },
);

requestRouter.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const user = req.user;
      const { status, requestId } = req.params;

      const validStatuses = ["accepted", "rejected"];
      const isValidStatus = validStatuses.includes(status);

      if (!isValidStatus) {
        return res.status(400).json({
          message: "Invalid Status!",
        });
      }

      const connectionReq = await ConnectionRequest.findOne({
        _id: requestId,
        toUserId: user._id,
        status: "interested",
      });

      if (!connectionReq) {
        return res.status(404).json({
          message: "Connection request not found",
        });
      }

      connectionReq.status = status;
      const data = await connectionReq.save();

      res.json({
        message: "Connection request " + status + " successfully.",
        data,
      });
    } catch (error) {
        res.status(400).json({
            message: "ERROR:" + error
        });
    }
  },
);

module.exports = requestRouter;