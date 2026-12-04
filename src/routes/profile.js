const express = require("express");
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData, validateNewPassword } = require("../utils/validation");
const bcrypt = require("bcrypt");

const profileRouter = express.Router();

profileRouter.get("/profile/view", userAuth, async (req,res) => {
    try {
        const user = req.user;
        res.send(user);
    } catch (error) {
        res.status(400).send("ERROR: " + error);
    }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
    try {
        const isValidEdit = validateEditProfileData(req);
        if(!isValidEdit) {
            throw new Error("Edit is not allowed. Invalid edit request!")
        }

        const curUser = req.user;
        Object.keys(req.body).forEach((key) => curUser[key] = req.body[key]);
        await curUser.save();
        res.json({
            message: "User profile data updated successfully",
            data: curUser
        });
    } catch (error) {
        res.status(400).send("ERROR: " + error);
    }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
    try {
        const user = req.user;
        
        const { currentPassword, newPassword } = req.body;
        const isValidCurrPassword = await user.validatePassword(currentPassword, user.password);

        if(!isValidCurrPassword) {
            throw new error("Incorrect current password!");
        }

        const isValidNewPassword = validateNewPassword(newPassword);
        if(!isValidNewPassword) {
            throw new error("Enter a strong new password");
        }

        const newPassHash = await bcrypt.hash(newPassword, 10);
        //update db
        user.password = newPassHash;
        await user.save();
        
        res.json({ 
            message: "Password updated successfully.",
            data: user
        });
    } catch (error) {
        res.status(400).send("ERROR: " + error);
    }

});

module.exports = profileRouter;