from flask import Flask, render_template, request, jsonify
import random
import pandas as pd

app = Flask(__name__)

# Mock model - creates synthetic fair pay based on heuristics
def mock_predict(profile):
    """Mock ML model that predicts fair pay based on role and metrics"""
    job_title = profile['JobTitle'].values[0]
    perf = profile['PerfEval'].values[0]
    sen = profile['Seniority'].values[0]
    
    # Base salaries for different roles
    base_salaries = {
        'engineer': 85000,
        'manager': 110000,
        'analyst': 75000,
        'designer': 80000,
        'product': 95000,
    }
    
    base = base_salaries.get(job_title.lower(), 80000)
    
    # Adjust based on performance and seniority
    perf_multiplier = 1 + (perf / 5) * 0.15  # 0-15% increase
    sen_multiplier = 1 + (sen / 5) * 0.25    # 0-25% increase
    
    fair_pay = base * perf_multiplier * sen_multiplier
    return [fair_pay]

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        data = request.json
        actual_pay = float(data['actual_pay'])
        perf = int(data['performance'])
        sen = int(data['seniority'])
        
        # 1. AI Merit Prediction (Blind to Gender)
        profile = pd.DataFrame([{
            'JobTitle': data['job_title'], 
            'Age': 35, 
            'PerfEval': perf,
            'Education': 'Masters', 
            'Dept': data['department'], 
            'Seniority': sen
        }])
        
        ai_fair_pay = mock_predict(profile)[0]
        
        # 2. Advanced Metrics
        equity_score = actual_pay / ai_fair_pay
        value_gap = ai_fair_pay - actual_pay
        readiness_index = ((perf / 5) * 70) + ((sen / 5) * 30)

        # 3. PROFESSIONAL AUDIT LOGIC (Hierarchy of Analysis)
        
        # Determine Equity Status (The Bias Check)
        is_biased = equity_score < 0.90
        if is_biased:
            bias_prefix = f"⚠️ BIAS ALERT: ${max(0, value_gap):,.0f} Value Gap detected. "
            report_class = "danger"
        else:
            bias_prefix = ""
            report_class = "info"

        # Determine Promotion Status (The Growth Check)
        if perf >= 4 and sen >= 3:
            status = "Priority Promotion Candidate"
            rec = bias_prefix + "High-performing asset. Performance-to-tenure ratio suggests immediate vertical transition to align with AI-predicted fair pay."
            if not is_biased: report_class = "success"
        elif readiness_index >= 65:
            status = "Advancement Track"
            rec = bias_prefix + "Solid contributor demonstrating readiness for increased complexity. Recommend title adjustment to match merit baseline."
        else:
            status = "Sustained Growth Phase"
            # If they are underpaid but not ready for promotion, we still warn the manager!
            if is_biased:
                rec = bias_prefix + "While currently in a growth phase, compensation is significantly lagging behind role-based merit. Salary market-correction required."
            else:
                status = "Sustained Growth Phase"
                rec = "Current output is aligned with merit. Focus on core technical upskilling and increasing task ownership."
                report_class = "info"

        return jsonify({
            "fair_pay": f"${ai_fair_pay:,.2f}",
            "equity_score": round(equity_score, 2),
            "status": status,
            "recommendation": rec,
            "report_class": report_class,
            "value_gap": f"${max(0, value_gap):,.2f}",
            "readiness": f"{round(readiness_index)}%"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5002)