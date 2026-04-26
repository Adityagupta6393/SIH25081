const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
//Middlewares
app.use(cors());
app.use(express.json());

//MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

//Routes
app.get("/", (req, res) => {
  res.send("SIH 25081 Backend Running 🚀");
});

const trainRoutes = require("./routes/trainRoutes");
app.use("/api/trains", trainRoutes);

const scheduleRoutes = require("./routes/scheduleRoutes");
app.use("/api/schedule", scheduleRoutes);

//Server Listenign
app.listen(5000, () => console.log("Server running on port 5000"));

