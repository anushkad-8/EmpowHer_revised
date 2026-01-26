#!/usr/bin/env node

/**
 * ChildCareSupport - API Connectivity Tester
 * This script tests the backend API without needing a browser
 */

const http = require('http');

function testEndpoint(path, method = 'GET', data = null) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5176,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let body = '';

      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: body
        });
      });
    });

    req.on('error', (error) => {
      resolve({
        error: error.message,
        status: null
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        error: 'Request timeout after 5 seconds',
        status: null
      });
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function runTests() {
  console.log('🧪 ChildCareSupport API Test Suite\n');
  console.log('Testing http://localhost:5176...\n');

  // Test 1: Health Check
  console.log('📋 Test 1: Health Check (/health)');
  let result = await testEndpoint('/health');
  if (result.error) {
    console.log('❌ FAILED - Cannot connect to backend');
    console.log('   Error:', result.error);
    console.log('\n⚠️  Make sure backend is running: npm run dev in backend folder\n');
    return;
  }
  console.log('✅ PASSED - Status:', result.status);
  console.log('   Response:', result.body.substring(0, 100) + '...\n');

  // Test 2: API Test Endpoint
  console.log('📋 Test 2: API Test Endpoint (/api/test)');
  result = await testEndpoint('/api/test');
  console.log(result.error ? '❌ FAILED' : '✅ PASSED', '- Status:', result.status);
  console.log('   Response:', result.body.substring(0, 100) + '...\n');

  // Test 3: API Status
  console.log('📋 Test 3: API Status (/api/status)');
  result = await testEndpoint('/api/status');
  console.log(result.error ? '❌ FAILED' : '✅ PASSED', '- Status:', result.status);
  if (result.body) {
    try {
      const parsed = JSON.parse(result.body);
      console.log('   Database Mode:', parsed.database || parsed.usingMongoDB ? 'MongoDB' : 'In-Memory');
      console.log('   Response:', JSON.stringify(parsed, null, 2).substring(0, 150) + '...');
    } catch (e) {
      console.log('   Response:', result.body.substring(0, 100) + '...');
    }
  }
  console.log();

  // Test 4: Registration (will fail validation but tests endpoint)
  console.log('📋 Test 4: Registration Endpoint (/api/auth/register)');
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    organization: 'Test Org',
    location: { address: 'Test Address, City, State' }
  };
  result = await testEndpoint('/api/auth/register', 'POST', testUser);
  console.log(result.error ? '❌ Connection Error' : '✅ Endpoint Reached', '- Status:', result.status);
  if (result.body) {
    try {
      const parsed = JSON.parse(result.body);
      if (parsed.token) {
        console.log('   ✅ Registration successful!');
        console.log('   User:', parsed.user);
        console.log('   Token:', parsed.token.substring(0, 20) + '...');
      } else if (parsed.message) {
        console.log('   Message:', parsed.message);
      }
    } catch (e) {
      console.log('   Response:', result.body.substring(0, 150) + '...');
    }
  }
  console.log();

  // Summary
  console.log('========================================');
  console.log('✅ All Tests Complete!');
  console.log('========================================\n');
  console.log('Next Steps:');
  console.log('1. Open browser: http://localhost:5176');
  console.log('2. Click ChildCareSupport card');
  console.log('3. Click "Sign up"');
  console.log('4. Fill and submit form');
  console.log('5. Check browser console (F12) for logs');
  console.log();
}

// Run tests
runTests().catch(console.error);
