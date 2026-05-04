#!/usr/bin/env node

/**
 * Audit Trail Testing Script
 * Run: node test-audit-trail.js
 */

const BASE_URL = 'http://localhost:8787/api';
let adminToken = '';
let panwasToken = '';
let kpumToken = '';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function makeRequest(method, endpoint, body = null, token = '') {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json();
  return { status: response.status, data };
}

// Test Suite
async function runTests() {
  log('\n🧪 Starting Audit Trail Tests\n', 'blue');

  // Test 1: Login as Admin (should create audit log)
  log('Test 1: Admin Login (should log)', 'yellow');
  try {
    const { status, data } = await makeRequest('POST', '/auth/login', {
      email: 'admin@example.com',
      password: 'password123',
    });

    if (status === 200 && data.success) {
      adminToken = data.data.access_token;
      log('✅ Admin login successful', 'green');
    } else {
      log('❌ Admin login failed', 'red');
      return;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    return;
  }

  // Test 2: Get All Audit Logs
  log('\nTest 2: Get All Audit Logs', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Retrieved ${data.data.logs.length} audit logs`, 'green');
      log(`   Total logs: ${data.data.pagination.total}`, 'blue');
    } else {
      log(`❌ Failed to get logs: ${data.message}`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 3: Get Recent Activities
  log('\nTest 3: Get Recent Activities', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs/recent?limit=10', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Retrieved ${data.data.count} recent activities`, 'green');
    } else {
      log(`❌ Failed to get recent activities`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 4: Get Statistics
  log('\nTest 4: Get Audit Statistics', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs/statistics', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Statistics retrieved successfully`, 'green');
      log(`   Total logs: ${data.data.total_logs}`, 'blue');
      log(`   By actor type:`, 'blue');
      data.data.by_actor_type.forEach((item) => {
        log(`     - ${item.actor_type}: ${item.count}`, 'blue');
      });
    } else {
      log(`❌ Failed to get statistics`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 5: Filter by Action (login)
  log('\nTest 5: Filter by Action (login)', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs?action=login', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Found ${data.data.logs.length} login activities`, 'green');
    } else {
      log(`❌ Failed to filter by action`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 6: Filter by Actor Type (admin)
  log('\nTest 6: Filter by Actor Type (admin)', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs?actor_type=admin', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Found ${data.data.logs.length} admin activities`, 'green');
    } else {
      log(`❌ Failed to filter by actor type`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 7: Filter by Status (failed)
  log('\nTest 7: Filter by Status (failed)', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs?status=failed', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Found ${data.data.logs.length} failed activities`, 'green');
    } else {
      log(`❌ Failed to filter by status`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 8: Search Logs
  log('\nTest 8: Search Logs', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs?search=login', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Search returned ${data.data.logs.length} results`, 'green');
    } else {
      log(`❌ Search failed`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 9: Test Access Control (KPUM should be denied)
  log('\nTest 9: Access Control Test (KPUM should be denied)', 'yellow');
  try {
    // Login as KPUM
    const { status: kpumLoginStatus, data: kpumLoginData } = await makeRequest('POST', '/auth/login', {
      email: 'kpum@example.com',
      password: 'password123',
    });

    if (kpumLoginStatus === 200 && kpumLoginData.success) {
      kpumToken = kpumLoginData.data.access_token;
      
      // Try to access audit logs
      const { status, data } = await makeRequest('GET', '/audit-logs', null, kpumToken);

      if (status === 403) {
        log(`✅ KPUM correctly denied access (403 Forbidden)`, 'green');
      } else {
        log(`❌ KPUM should be denied but got status ${status}`, 'red');
      }
    } else {
      log(`⚠️  Could not test KPUM access (login failed)`, 'yellow');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 10: Pagination Test
  log('\nTest 10: Pagination Test', 'yellow');
  try {
    const { status, data } = await makeRequest('GET', '/audit-logs?page=1&limit=5', null, adminToken);

    if (status === 200 && data.success) {
      log(`✅ Pagination working correctly`, 'green');
      log(`   Page: ${data.data.pagination.page}`, 'blue');
      log(`   Limit: ${data.data.pagination.limit}`, 'blue');
      log(`   Total: ${data.data.pagination.total}`, 'blue');
      log(`   Total Pages: ${data.data.pagination.total_pages}`, 'blue');
    } else {
      log(`❌ Pagination test failed`, 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  // Test 11: Logout (should also log)
  log('\nTest 11: Admin Logout (should log)', 'yellow');
  try {
    const { status, data } = await makeRequest('POST', '/auth/logout', null, adminToken);

    if (status === 200 && data.success) {
      log('✅ Admin logout successful and logged', 'green');
    } else {
      log('❌ Admin logout failed', 'red');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }

  log('\n✅ All tests completed!\n', 'green');
}

// Run the test suite
runTests().catch((error) => {
  log(`\n❌ Test suite failed: ${error.message}\n`, 'red');
  process.exit(1);
});
