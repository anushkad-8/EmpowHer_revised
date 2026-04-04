const checks = [
  { name: 'Platform Backend', url: 'http://localhost:5000/auth/me' },
  { name: 'Platform Frontend', url: 'http://localhost:5174' },
  { name: 'RampUp Backend', url: 'http://localhost:3001/health' },
  { name: 'RampUp Frontend', url: 'http://localhost:5175' },
  { name: 'ChildCareSupport Backend', url: 'http://localhost:5180/health' },
  { name: 'ChildCareSupport Frontend', url: 'http://localhost:5176' },
  { name: 'ConsideredScheduling Backend', url: 'http://localhost:5001/health' },
  { name: 'ConsideredScheduling Frontend', url: 'http://localhost:3000' },
  { name: 'OutcomeEquity', url: 'http://localhost:5002' },
];

async function checkService(service) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);

  try {
    const response = await fetch(service.url, { method: 'GET', signal: controller.signal });
    const ok = response.status >= 200 && response.status < 500;
    return { ...service, ok, status: response.status };
  } catch (error) {
    return { ...service, ok: false, status: 'DOWN', error: error.name };
  } finally {
    clearTimeout(timeout);
  }
}

const results = await Promise.all(checks.map(checkService));

console.log('\nEmpowHer service health summary\n');
for (const result of results) {
  const status = result.ok ? 'UP' : 'DOWN';
  console.log(`${status.padEnd(4)} | ${String(result.status).padEnd(4)} | ${result.name} -> ${result.url}`);
}

const downServices = results.filter((result) => !result.ok);
if (downServices.length > 0) {
  process.exitCode = 1;
}
