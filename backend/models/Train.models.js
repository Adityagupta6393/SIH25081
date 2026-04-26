const mongoose = require("mongoose");

const trainSchema = new mongoose.Schema({
  trainId: String,
  fitness: Boolean,
  maintenanceStatus: String, // OPEN / CLOSED
  mileage: Number,
  isCleaned: Boolean,
  brandingPriority: Number
});

module.exports = mongoose.model("Train", trainSchema);