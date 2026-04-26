// const express = require("express");
// const axios = require("axios");
// const Train = require("../models/Train.models.js");

// const router = express.Router();

// router.get("/generate", async (req, res) => {
//   try {
//     const trains = await Train.find();

//     // const response = await axios.post("http://127.0.0.1:8000/schedule", {
//     //   trains: trains
//     // });
//     const response = await axios.post("http://127.0.0.1:8000/schedule", {
//       trains: trains,
//       requiredTrains: 8   // dynamic value
//     });

//     res.json(response.data);

//   } catch (error) {
//     console.log(error.message);
//     res.status(500).send("Error generating schedule");
//   }
// });

// module.exports = router;

const express = require("express");
const axios = require("axios");
const Train = require("../models/Train.models.js"); // ensure this file exists

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const trains = await Train.find();

    const response = await axios.post("http://127.0.0.1:8000/schedule", {
      trains: trains,
      requiredTrains: req.body.requiredTrains || 5
    });

    res.json(response.data);

  } catch (error) {
    console.log(error.message);
    res.status(500).send("Error generating schedule");
  }
});

module.exports = router;