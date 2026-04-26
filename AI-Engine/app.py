#Optimized further using google ortools
from flask import Flask, request, jsonify
from ortools.linear_solver import pywraplp

app = Flask(__name__)

@app.route("/schedule", methods=["POST"])
def schedule():
    try:
        data = request.json or {}
        trains = data.get("trains", [])

        # ✅ Step 1: Filter valid trains safely
        valid_trains = []
        for train in trains:
            if (
                train.get("fitness") == True and
                train.get("maintenanceStatus") == "CLOSED" and
                train.get("isCleaned") == True
            ):
                valid_trains.append(train)

        # ✅ Edge Case: No valid trains
        if len(valid_trains) == 0:
            return jsonify({
                "selected_trains": [],
                "message": "No valid trains available"
            })

        n = len(valid_trains)

        # ✅ Step 2: Create Solver
        solver = pywraplp.Solver.CreateSolver('SCIP')
        if not solver:
            return jsonify({"error": "Solver not created"})

        # ✅ Step 3: Decision Variables
        x = [solver.IntVar(0, 1, f'x_{i}') for i in range(n)]

        # ✅ Step 4: Objective Function (Robust Scoring)
        objective = solver.Objective()

        for i in range(n):
            mileage = valid_trains[i].get("mileage", 0)
            branding = valid_trains[i].get("brandingPriority", 0)
            is_cleaned = valid_trains[i].get("isCleaned", False)

            mileage_score = max(0, 2000 - mileage)
            branding_score = branding * 100
            cleaning_bonus = 50 if is_cleaned else 0

            total_score = mileage_score + branding_score + cleaning_bonus

            objective.SetCoefficient(x[i], total_score)

        objective.SetMaximization()

        # ✅ Step 5: ULTRA SAFE Constraint Handling
        required = data.get("requiredTrains", 5)

        # Convert to int safely
        try:
            required = int(required)
        except:
            required = 5

        # Handle invalid values
        if required <= 0:
            required = 1

        # Prevent exceeding available trains
        required = min(required, n)

        solver.Add(sum(x) == required)

        # Debug logs (optional)
        print("Valid trains:", n)
        print("Requested trains:", required)

        # ✅ Step 6: Solve
        status = solver.Solve()

        # ✅ Handle solver failure
        if status != pywraplp.Solver.OPTIMAL:
            return jsonify({
                "selected_trains": [],
                "message": "No optimal solution found"
            })

        # ✅ Step 7: Extract Results with Explainable AI
        selected_trains = []

        for i in range(n):
            if x[i].solution_value() == 1:
                train = valid_trains[i]
                reasons = []

                if train.get("fitness"):
                    reasons.append("Fit for service")

                if train.get("maintenanceStatus") == "CLOSED":
                    reasons.append("No pending maintenance")

                if train.get("isCleaned"):
                    reasons.append("Cleaned and ready")

                if train.get("brandingPriority", 0) >= 4:
                    reasons.append("High branding priority")

                if train.get("mileage", 9999) < 800:
                    reasons.append("Low mileage (good condition)")

                train["reasons"] = reasons
                selected_trains.append(train)

        return jsonify({
            "selected_trains": selected_trains
        })

    except Exception as e:
        print("ERROR:", str(e))
        return jsonify({
            "error": "Something went wrong",
            "details": str(e)
        }), 500


if __name__ == "__main__":
    app.run(port=8000)