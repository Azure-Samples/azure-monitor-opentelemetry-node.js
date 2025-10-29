#!/usr/bin/env node

/**
 * Load Test Script for Azure Monitor OpenTelemetry
 * 
 * This script generates a higher volume of requests to create more substantial
 * telemetry data for testing and demonstration purposes.
 * 
 * Usage: node test/load-test.js [server-port] [concurrent-users] [requests-per-user]
 * Defaults: port=8081, users=5, requests=10
 */

const http = require('http');
const { performance } = require('perf_hooks');

const SERVER_PORT = process.argv[2] || 8081;
const CONCURRENT_USERS = parseInt(process.argv[3]) || 5;
const REQUESTS_PER_USER = parseInt(process.argv[4]) || 10;
const BASE_URL = `http://localhost:${SERVER_PORT}`;

// Mix of endpoints to test
const ENDPOINTS = [
    '/',
    '/mysql',
    '/mongo', 
    '/postgres',
    '/redis',
    '/http',
    '/span',
    '/metric'
];

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

function makeRequest(endpoint) {
    return new Promise((resolve, reject) => {
        const startTime = performance.now();
        
        const req = http.get(`${BASE_URL}${endpoint}`, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                const endTime = performance.now();
                const duration = Math.round(endTime - startTime);
                
                resolve({
                    statusCode: res.statusCode,
                    duration: duration,
                    endpoint: endpoint
                });
            });
        });
        
        req.on('error', (error) => {
            reject({ error: error.message, endpoint });
        });
        
        req.setTimeout(5000, () => {
            req.destroy();
            reject({ error: 'Timeout', endpoint });
        });
    });
}

async function simulateUser(userId) {
    const results = [];
    const userStartTime = performance.now();
    
    log(`🚀 User ${userId} starting ${REQUESTS_PER_USER} requests...`, colors.blue);
    
    for (let i = 0; i < REQUESTS_PER_USER; i++) {
        // Random endpoint selection
        const endpoint = ENDPOINTS[Math.floor(Math.random() * ENDPOINTS.length)];
        
        try {
            const result = await makeRequest(endpoint);
            results.push(result);
            
            // Random delay between requests (100-500ms)
            const delay = Math.floor(Math.random() * 400) + 100;
            await new Promise(resolve => setTimeout(resolve, delay));
            
        } catch (error) {
            results.push(error);
        }
    }
    
    const userTotalTime = Math.round(performance.now() - userStartTime);
    const successCount = results.filter(r => r.statusCode === 200).length;
    const avgResponseTime = results
        .filter(r => r.duration)
        .reduce((sum, r) => sum + r.duration, 0) / 
        (results.filter(r => r.duration).length || 1);
    
    log(`✅ User ${userId} completed: ${successCount}/${REQUESTS_PER_USER} successful, avg: ${Math.round(avgResponseTime)}ms, total: ${userTotalTime}ms`, colors.green);
    
    return {
        userId,
        results,
        successCount,
        totalRequests: REQUESTS_PER_USER,
        avgResponseTime: Math.round(avgResponseTime),
        totalTime: userTotalTime
    };
}

async function runLoadTest() {
    log('🔥 Azure Monitor OpenTelemetry Load Test', colors.bright);
    log('=' .repeat(50), colors.cyan);
    log(`📡 Target: ${BASE_URL}`, colors.cyan);
    log(`👥 Concurrent Users: ${CONCURRENT_USERS}`, colors.cyan);
    log(`📊 Requests per User: ${REQUESTS_PER_USER}`, colors.cyan);
    log(`🎯 Total Requests: ${CONCURRENT_USERS * REQUESTS_PER_USER}`, colors.cyan);
    log('=' .repeat(50), colors.cyan);
    
    // Check server availability
    try {
        await makeRequest('/');
        log('✅ Server is responding', colors.green);
    } catch (error) {
        log('❌ Server not responding. Make sure it\'s running with: npm run server', colors.red);
        process.exit(1);
    }
    
    const testStartTime = performance.now();
    
    // Start all users concurrently
    log(`🚀 Starting ${CONCURRENT_USERS} concurrent users...`, colors.yellow);
    
    const userPromises = [];
    for (let i = 1; i <= CONCURRENT_USERS; i++) {
        userPromises.push(simulateUser(i));
    }
    
    // Wait for all users to complete
    const userResults = await Promise.all(userPromises);
    
    const testEndTime = performance.now();
    const totalTestTime = Math.round(testEndTime - testStartTime);
    
    // Calculate aggregate statistics
    const totalRequests = userResults.reduce((sum, user) => sum + user.totalRequests, 0);
    const totalSuccessful = userResults.reduce((sum, user) => sum + user.successCount, 0);
    const totalFailed = totalRequests - totalSuccessful;
    const overallAvgResponseTime = userResults.reduce((sum, user) => sum + user.avgResponseTime, 0) / userResults.length;
    const requestsPerSecond = Math.round(totalRequests / (totalTestTime / 1000));
    
    // Results summary
    log('\n📊 Load Test Results', colors.bright);
    log('=' .repeat(50), colors.cyan);
    log(`📈 Total Requests: ${totalRequests}`, colors.cyan);
    log(`✅ Successful: ${totalSuccessful} (${Math.round(totalSuccessful/totalRequests*100)}%)`, colors.green);
    log(`❌ Failed: ${totalFailed} (${Math.round(totalFailed/totalRequests*100)}%)`, colors.red);
    log(`⚡ Requests/sec: ${requestsPerSecond}`, colors.cyan);
    log(`⏱️  Avg Response Time: ${Math.round(overallAvgResponseTime)}ms`, colors.cyan);
    log(`🕐 Total Test Time: ${totalTestTime}ms`, colors.cyan);
    
    // Per-user breakdown
    log('\n👥 Per-User Results:', colors.bright);
    userResults.forEach(user => {
        const successRate = Math.round(user.successCount / user.totalRequests * 100);
        log(`  User ${user.userId}: ${user.successCount}/${user.totalRequests} (${successRate}%) - avg: ${user.avgResponseTime}ms`, 
            successRate === 100 ? colors.green : colors.yellow);
    });
    
    log('\n🔍 Azure Monitor Impact:', colors.bright);
    log(`• Generated ${totalSuccessful} successful HTTP requests`, colors.green);
    log(`• Created database dependency telemetry`, colors.green);
    log(`• Produced distributed traces across services`, colors.green);
    log(`• Generated custom metrics and spans`, colors.green);
    log(`• Created realistic load patterns for monitoring`, colors.green);
    
    log('\n💡 Tips for Azure Monitor:', colors.bright);
    log('• Check Application Map for service topology', colors.cyan);
    log('• View Performance counters for system metrics', colors.cyan);
    log('• Analyze Request rates and response times', colors.cyan);
    log('• Look for any Dependency failures or timeouts', colors.cyan);
    log('• Monitor Live Metrics during the test run', colors.cyan);
    
    if (totalSuccessful === totalRequests) {
        log('\n🎉 Load test completed successfully! Rich telemetry data generated.', colors.green);
        process.exit(0);
    } else {
        log(`\n⚠️  Load test completed with ${totalFailed} failed requests.`, colors.yellow);
        process.exit(0);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    log('\n🛑 Load test interrupted by user', colors.yellow);
    process.exit(0);
});

// Run the load test
runLoadTest().catch(error => {
    log(`💥 Load test failed: ${error.message}`, colors.red);
    console.error(error);
    process.exit(1);
});