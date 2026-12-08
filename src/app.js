const express = require("express");
const connectDB = require("./config/database");
const cookieParser = require('cookie-parser');
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/requests");
const userRouter = require("./routes/user");
const cors = require("cors");


const app = express();

const corsOptions = {
    origin: "http://localhost:5173",
    credentials: true
}

//middleware for converting req body json to js object
app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));

//express router routes
app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);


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