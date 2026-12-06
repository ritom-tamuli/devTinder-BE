const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema({
    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    status: {
        type: String,
        required: true,
        enum: {
            values: [ "ignored", "interested", "accepted", "rejected"],
            message: '{VALUE} is not a supported status!'
        }
    }
}, {
    timestamps: true
});

//adding compound index
connectionRequestSchema.index({ fromUserId: 1, toUserId: 1});

// pre hook middleware to check toUserId !== fromUserId - triggers before save
connectionRequestSchema.pre("save", function () {
    if(this.fromUserId.equals(this.toUserId)) {
        throw new Error("Cannot send request to yourself!");
    }
})

const ConnectionRequestModel = mongoose.model("ConnectionRequestModel", connectionRequestSchema);

module.exports = ConnectionRequestModel;