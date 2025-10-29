#!/usr/bin/env node

/**
 * Azure Monitor OpenTelemetry Test Script
 * 
 * This script exercises all the application endpoints to generate telemetry data
 * that can be observed in Azure Monitor Application Insights.
 * 
 * Usage: node test/telemetry-test.js [server-port]
 * Default port: 8081
 */

const http = require('http');
const { performance } = require('perf_hooks');

const SERVER_PORT = process.argv[2] || 8081;
const BASE_URL = `http://localhost:${SERVER_PORT}`;
const TEST_DELAY = 1000; // 1 second between requests

// Test endpoints that will generate different types of telemetry
const TEST_ENDPOINTS = [
    {
        path: '/',
        description: 'Basic HTTP endpoint',
        expectedResponse: 'Hello World!'
    },
    {
        path: '/mysql',
        description: 'MySQL database query',
        expectedContains: 'SELECT 1 + 1 as solution'
    },
    {
        path: '/mongo',
        description: 'MongoDB operations',
        expectedContains: 'Inserted a document with id'
    },
    {
        path: '/postgres',
        description: 'PostgreSQL query',
        expectedContains: 'Postgres connected and queried at'
    },
    {
        path: '/redis',
        description: 'Redis operations',
        expectedContains: 'Added 2 items'
    },
    {
        path: '/http',
        description: 'Outbound HTTP request (to bing.com)',
        expectedResponse: 'Done'
    },
    {
        path: '/span',
        description: 'Custom span creation and tracing',
        expectedResponse: 'Done'
    },
    {
        path: '/exception',
        description: 'Exception handling and tracing',
        expectedResponse: 'Done'
    },
    {
        path: '/metric',
        description: 'Custom metric generation',
        expectedResponse: 'Metric incremented'
    }
];

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

function makeRequest(endpoint) {
    return new Promise((resolve, reject) => {
        const startTime = performance.now();
        
        const req = http.get(`${BASE_URL}${endpoint.path}`, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                const endTime = performance.now();
                const duration = Math.round(endTime - startTime);
                
                resolve({
                    statusCode: res.statusCode,
                    data: data,
                    duration: duration,
                    headers: res.headers
                });
            });
        });
        
        req.on('error', (error) => {
            reject(error);
        });
        
        req.setTimeout(10000, () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });
    });
}

async function testEndpoint(endpoint, testNumber, totalTests) {
    const prefix = `[${testNumber}/${totalTests}]`;
    
    try {
        log(`${prefix} Testing: ${endpoint.description}`, colors.blue);
        log(`${prefix} URL: ${BASE_URL}${endpoint.path}`, colors.cyan);
        
        const response = await makeRequest(endpoint);
        
        // Validate response
        let isValid = true;
        let validationMessage = '';
        
        if (response.statusCode !== 200) {
            isValid = false;
            validationMessage = `Expected status 200, got ${response.statusCode}`;
        } else if (endpoint.expectedResponse && response.data !== endpoint.expectedResponse) {
            isValid = false;
            validationMessage = `Response mismatch. Expected: "${endpoint.expectedResponse}", Got: "${response.data}"`;
        } else if (endpoint.expectedContains && !response.data.includes(endpoint.expectedContains)) {
            isValid = false;
            validationMessage = `Response doesn't contain expected text: "${endpoint.expectedContains}"`;
        }
        
        if (isValid) {
            log(`${prefix} ✅ SUCCESS (${response.duration}ms) - ${response.data.substring(0, 50)}${response.data.length > 50 ? '...' : ''}`, colors.green);
        } else {
            log(`${prefix} ❌ FAILED - ${validationMessage}`, colors.red);
            log(`${prefix} Response: ${response.data}`, colors.yellow);
        }
        
        return {
            endpoint: endpoint.path,
            success: isValid,
            statusCode: response.statusCode,
            duration: response.duration,
            responseLength: response.data.length,
            error: isValid ? null : validationMessage
        };
        
    } catch (error) {
        log(`${prefix} ❌ ERROR - ${error.message}`, colors.red);
        return {
            endpoint: endpoint.path,
            success: false,
            error: error.message,
            duration: 0
        };
    }
}

async function waitForServer() {
    log('🔍 Checking if server is running...', colors.yellow);
    
    for (let i = 0; i < 10; i++) {
        try {
            await makeRequest({ path: '/' });
            log('✅ Server is responding!', colors.green);
            return true;
        } catch (error) {
            if (i === 9) {
                log(`❌ Server not responding after 10 attempts. Make sure the server is running on port ${SERVER_PORT}`, colors.red);
                log(`💡 Run: npm run server`, colors.yellow);
                return false;
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
}

async function runTests() {
    log('🚀 Azure Monitor OpenTelemetry Test Suite', colors.bright);
    log('=' .repeat(50), colors.cyan);
    log(`📡 Target Server: ${BASE_URL}`, colors.cyan);
    log(`⏱️  Delay between requests: ${TEST_DELAY}ms`, colors.cyan);
    log(`🧪 Total tests: ${TEST_ENDPOINTS.length}`, colors.cyan);
    log('=' .repeat(50), colors.cyan);
    
    // Check if server is running
    if (!(await waitForServer())) {
        process.exit(1);
    }
    
    const results = [];
    const startTime = performance.now();
    
    // Run tests
    for (let i = 0; i < TEST_ENDPOINTS.length; i++) {
        const endpoint = TEST_ENDPOINTS[i];
        const result = await testEndpoint(endpoint, i + 1, TEST_ENDPOINTS.length);
        results.push(result);
        
        // Wait between requests to spread telemetry over time
        if (i < TEST_ENDPOINTS.length - 1) {
            await new Promise(resolve => setTimeout(resolve, TEST_DELAY));
        }
    }
    
    const totalTime = Math.round(performance.now() - startTime);
    
    // Summary
    log('\n📊 Test Results Summary', colors.bright);
    log('=' .repeat(50), colors.cyan);
    
    const successful = results.filter(r => r.success).length;
    const failed = results.length - successful;
    
    log(`✅ Successful: ${successful}`, colors.green);
    log(`❌ Failed: ${failed}`, colors.red);
    log(`⏱️  Total time: ${totalTime}ms`, colors.cyan);
    
    if (failed > 0) {
        log('\n❌ Failed Tests:', colors.red);
        results.filter(r => !r.success).forEach(result => {
            log(`  • ${result.endpoint}: ${result.error}`, colors.yellow);
        });
    }
    
    log('\n🔍 What to check in Azure Monitor:', colors.bright);
    log('1. Go to your Application Insights resource in Azure Portal', colors.cyan);
    log('2. Navigate to "Application map" to see service dependencies', colors.cyan);
    log('3. Check "Live Metrics" for real-time telemetry', colors.cyan);
    log('4. View "Requests" to see HTTP request telemetry', colors.cyan);
    log('5. Check "Dependencies" for database and external service calls', colors.cyan);
    log('6. Look at "Exceptions" for any error telemetry', colors.cyan);
    log('7. Review "Custom Metrics" for the manual counter metric', colors.cyan);
    log('8. Examine "Traces" for distributed tracing data', colors.cyan);
    
    log('\n📈 Expected telemetry types generated:', colors.bright);
    log('• HTTP requests and responses', colors.green);
    log('• Database dependencies (MySQL, MongoDB, PostgreSQL, Redis)', colors.green);
    log('• External HTTP dependencies', colors.green);
    log('• Custom spans and traces', colors.green);
    log('• Exception telemetry', colors.green);
    log('• Custom metrics', colors.green);
    log('• Performance counters', colors.green);
    
    if (successful === results.length) {
        log('\n🎉 All tests passed! Telemetry data should be visible in Azure Monitor.', colors.green);
        process.exit(0);
    } else {
        log('\n⚠️  Some tests failed. Check the errors above.', colors.yellow);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    log('\n🛑 Test interrupted by user', colors.yellow);
    process.exit(0);
});

// Run the tests
runTests().catch(error => {
    log(`💥 Unexpected error: ${error.message}`, colors.red);
    console.error(error);
    process.exit(1);
});