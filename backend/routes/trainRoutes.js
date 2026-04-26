const express = require("express");
const router = express.Router();
const Train = require("../models/Train.models.js");

// Add train
router.post("/add", async (req, res) => {
  const train = new Train(req.body);
  await train.save();
  res.json(train);
});

// Get all trains
router.get("/", async (req, res) => {
  const trains = await Train.find();
  res.json(trains);
});

module.exports = router;