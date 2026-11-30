const express = require("express");
const connectDB = require("./config/database");
const validateSignUpData = require("./utils/validation");
const bcrypt = require("bcrypt");
const User = require("./models/user");
const validator = require("validator");
const cookieParser = require('cookie-parser');
const jwt = require("jsonwebtoken");
const { userAuth } = require("./middlewares/auth");


const app = express();

//middleware for converting req body json to js object
app.use(express.json());
app.use(cookieParser());

//signup new user
app.post("/signup", async (req, res) => {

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
        res.send("User Signed up successfully!!");
    } catch (err) {
        res.status(400).send("Error signing up the user: " + err.message);
    }

});

// login user
app.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;
        if(!validator.isEmail(emailId)) {
            throw new Error("Invalid Email!")
        }
        const user = await User.findOne({ emailId: emailId });
        if(!user) {
            throw new Error("Invalid credentials!");
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(isPasswordValid) {
            //creating a jwt
            const token = jwt.sign({ _id: user._id }, "secretdevtindertoken123@", { expiresIn: "7d" }); //7day expiry
            // jwt expires in value - 10 ~ 10sec, "10" ~ 10ms, "1d", "1h", etc
            res.cookie("devToken", token, { expires: new Date(Date.now() + 24 * 3600000) } ); //24hr expiry
            res.send("Login Successfull!");
        } 
        else {
            throw new Error("Invalid credentials!");
        }
    } catch (error) {
        res.status(400).send("ERROR: " + error);
    }
});

app.get("/profile", userAuth, async (req,res) => {
    try {
        const user = req.user;
        res.send(user);
    } catch (error) {
        res.status(400).send("ERROR: " + error);
    }
});


// connecting database first and then start app
connectDB()
    .then(() => {
        console.log("Database Connection Successful...");
        app.listen(3000, () => {
            console.log("Server started on port 3000");
        });
    })
    .catch((err) => {
        console.log("ERROR - Database Connection Failed!!");
    })