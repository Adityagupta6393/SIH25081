import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import "./index.css";

function App() {
  const [trains, setTrains] = useState([]);
  const [selected, setSelected] = useState([]);
  const [count, setCount] = useState(5);
  const [dark, setDark] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5000/api/trains")
      .then(res => setTrains(res.data))
      .catch(err => console.log(err));
  }, []);

  const generateSchedule = async () => {
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/schedule/generate", {
        requiredTrains: count
      });
      setSelected(res.data.selected_trains);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  return (
    <div className={dark ? "bg-gray-900 text-white min-h-screen" : "bg-gray-100 min-h-screen"}>

      {/* HEADER */}
      <div className="flex justify-between items-center p-6">
        <h1 className="text-3xl font-bold">🚆 AI Train Scheduler</h1>
        <button
          onClick={() => setDark(!dark)}
          className="bg-indigo-600 px-4 py-2 rounded hover:bg-indigo-700"
        >
          Toggle Theme
        </button>
      </div>

      {/* CONTROL PANEL */}
      <div className="flex justify-center gap-4 mb-6">
        <input
          type="number"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="p-2 rounded text-black"
        />

        <button
          onClick={generateSchedule}
          className="bg-green-600 px-6 py-2 rounded hover:bg-green-700"
        >
          {loading ? "Generating..." : "Generate Schedule"}
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-4 px-6 mb-6">
        {[
          { title: "Total Trains", value: trains.length },
          { title: "Selected", value: selected.length },
          { title: "Efficiency", value: `${Math.round((selected.length / (trains.length || 1)) * 100)}%` }
        ].map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05 }}
            className="bg-white/10 backdrop-blur-lg p-4 rounded-xl shadow-lg text-center"
          >
            <h2 className="text-lg">{item.title}</h2>
            <p className="text-2xl font-bold">{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* TRAIN LIST */}
      <div className="grid md:grid-cols-3 gap-4 px-6">
        {trains.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl shadow ${
              t.fitness && t.maintenanceStatus === "CLOSED" && t.isCleaned
                ? "bg-white/10"
                : "bg-red-400/20"
            }`}
          >
            <h3 className="font-bold">{t.trainId}</h3>
            <p>Mileage: {t.mileage}</p>
            <p>Branding: {t.brandingPriority}</p>
          </motion.div>
        ))}
      </div>

      {/* SELECTED */}
      <div className="px-6 mt-8">
        <h2 className="text-xl font-bold mb-4">Selected Trains</h2>

        <div className="grid md:grid-cols-2 gap-4">
          {selected.map((t, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-green-500/20 border border-green-400 p-4 rounded-xl"
            >
              <h3 className="font-bold">{t.trainId}</h3>

              <ul className="list-disc ml-5 mt-2">
                {t.reasons?.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default App;