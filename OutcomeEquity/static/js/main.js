document.getElementById('auditForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        job_title: document.getElementById('job_title').value,
        performance: document.getElementById('performance').value,
        seniority: document.getElementById('seniority').value,
        department: document.getElementById('department').value,
        actual_pay: document.getElementById('actual_pay').value
    };

    const response = await fetch('/analyze', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });
    const result = await response.json();

    const report = document.getElementById('reportSection');
    report.classList.remove('hidden');
    report.className = 'report-card ' + result.report_class;

    document.getElementById('resStatus').innerText = result.status;
    document.getElementById('resReadiness').innerText = result.readiness;
    document.getElementById('resRecommendation').innerText = result.recommendation;
    document.getElementById('resGap').innerText = result.value_gap;
    document.getElementById('resFair').innerText = result.fair_pay;
    document.getElementById('resEquity').innerText = result.equity_score;
});