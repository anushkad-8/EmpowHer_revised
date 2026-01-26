#!/usr/bin/env node

/**
 * ChildCareSupport - Complete Fix Verification Script
 * Verifies all fixes are in place before testing
 */

const fs = require('fs');
const path = require('path');

const checks = [
  {
    name: 'vite.config.js - Proxy Configuration',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/frontend/vite.config.js',
    check: (content) => content.includes("proxy") && content.includes("'/api'")
  },
  {
    name: 'AuthContext.jsx - Axios BaseURL',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/frontend/src/context/AuthContext.jsx',
    check: (content) => content.includes("baseURL") && content.includes("'/api'")
  },
  {
    name: 'Frontend .env - API URL Configuration',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/frontend/.env',
    check: (content) => content.includes("VITE_API_URL")
  },
  {
    name: 'server.js - CORS Configuration',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/backend/server.js',
    check: (content) => content.includes("credentials: true") && content.includes("cors")
  },
  {
    name: 'server.js - Test Endpoint',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/backend/server.js',
    check: (content) => content.includes("'/api/test'")
  },
  {
    name: 'errorHandler.js - Error Logging',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/backend/middleware/errorHandler.js',
    check: (content) => content.includes("console.error")
  },
  {
    name: 'Backend .env - Port Configuration',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/backend/.env',
    check: (content) => content.includes("PORT=5176")
  },
  {
    name: 'authController.js - Validation Logic',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/backend/controllers/authController.js',
    check: (content) => content.includes("validateEmail") && content.includes("validatePassword")
  },
  {
    name: 'db.js - Database Configuration',
    file: 'd:/Projects/EmpowHer/ChildCareSupport/backend/config/db.js',
    check: (content) => content.includes("inMemoryDB")
  }
];

console.log('\n' + '='.repeat(60));
console.log('✅ ChildCareSupport - Fix Verification Checklist');
console.log('='.repeat(60) + '\n');

let passed = 0;
let failed = 0;
const issues = [];

checks.forEach((check, index) => {
  try {
    const filePath = path.normalize(check.file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    if (check.check(content)) {
      console.log(`✅ ${index + 1}. ${check.name}`);
      passed++;
    } else {
      console.log(`❌ ${index + 1}. ${check.name}`);
      failed++;
      issues.push(check.name);
    }
  } catch (error) {
    console.log(`⚠️  ${index + 1}. ${check.name} - File not readable`);
    failed++;
    issues.push(`${check.name} - ${error.message}`);
  }
});

console.log('\n' + '='.repeat(60));
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log('='.repeat(60) + '\n');

if (failed === 0) {
  console.log('🎉 ALL FIXES VERIFIED! ');
  console.log('\nYou are ready to test. Run these commands:\n');
  console.log('Terminal 1:');
  console.log('  taskkill /F /IM node.exe 2>$null');
  console.log('  cd d:\\Projects\\EmpowHer\\ChildCareSupport\\backend');
  console.log('  npm run dev');
  console.log('\nTerminal 2:');
  console.log('  cd d:\\Projects\\EmpowHer\\ChildCareSupport\\frontend');
  console.log('  npm run dev');
  console.log('\nThen open browser: http://localhost:5176\n');
} else {
  console.log('⚠️  SOME CHECKS FAILED\n');
  console.log('Issues found:');
  issues.forEach(issue => console.log(`  - ${issue}`));
  console.log('\nPlease review the fixes in:\n');
  console.log('  - START_HERE.md');
  console.log('  - REGISTRATION_TESTING_NOW.md');
  console.log('  - CHILDCARE_REGISTRATION_READY.md\n');
}

process.exit(failed === 0 ? 0 : 1);
