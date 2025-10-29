# OpenTelemetry Test Scripts

This directory contains automated test scripts to verify that OpenTelemetry is working correctly and generating telemetry data for Azure Monitor.

## Test Scripts

### `demo.sh`

A complete demo script that automates the entire process:
- Starts Docker services
- Builds the application  
- Starts the server
- Runs telemetry tests
- Runs a load test
- Provides guidance for viewing results

**Usage:**
```bash
npm run demo
# or
./test/demo.sh
```

### `telemetry-test.js`

A comprehensive test script that exercises all application endpoints to generate various types of telemetry data.

**Features:**
- Tests all HTTP endpoints (/, /mysql, /mongo, /postgres, /redis, /http, /span, /exception, /metric)
- Validates responses and provides detailed feedback
- Generates telemetry data that can be observed in Azure Monitor
- Colorized output for easy reading
- Graceful error handling and timeouts

**Usage:**
```bash
# Run with default port (8081)
node test/telemetry-test.js

# Run with custom port
node test/telemetry-test.js 8080
```

**Prerequisites:**
1. Make sure the server is running: `npm run server`
2. Ensure Docker services are running: `cd docker && docker compose up -d`
3. Copy the sample environment file and configure your Azure Application Insights: `cp sample.env .env` then edit the `.env` file with your connection details

## What Telemetry Data is Generated

The test script generates the following types of telemetry that you can observe in Azure Monitor:

### 1. HTTP Requests
- Request telemetry for each endpoint hit
- Response times and status codes
- Request URLs and methods

### 2. Database Dependencies
- **MySQL**: SQL query execution (`SELECT 1 + 1`)
- **MongoDB**: Document insertions and database operations
- **PostgreSQL**: Timestamp queries (`SELECT NOW()`)
- **Redis**: Key-value operations and sorted set operations

### 3. External HTTP Dependencies
- Outbound HTTP requests to external services (bing.com)
- Network latency and response tracking

### 4. Custom Spans and Traces
- Manual span creation with custom attributes
- Distributed tracing across service boundaries
- Custom events and annotations

### 5. Exception Telemetry
- Simulated exceptions and error conditions
- Exception stack traces and error details

### 6. Custom Metrics
- Manual counter metrics
- Performance measurements

## Viewing Results in Azure Monitor

After running the test script, you can view the generated telemetry in Azure Portal:

1. **Application Map**: Shows service topology and dependencies
2. **Live Metrics**: Real-time telemetry streaming
3. **Requests**: HTTP request performance and volumes
4. **Dependencies**: Database and external service calls
5. **Exceptions**: Error tracking and diagnostics
6. **Custom Metrics**: Your manual metrics and counters
7. **Traces**: End-to-end distributed traces
8. **Logs**: Detailed log events and custom telemetry

## Expected Output

When the test runs successfully, you should see:
- ✅ Green checkmarks for successful tests
- Response times for each endpoint
- Summary of passed/failed tests
- Instructions for viewing data in Azure Monitor

## Troubleshooting

**Server not responding:**
- Ensure the server is running: `npm run server`
- Check if the correct port is specified
- Verify Docker services are running

**Database connection errors:**
- Make sure Docker Compose services are running
- Check database container health: `docker compose ps`
- Copy and configure environment file: `cp sample.env .env` then verify database settings in the `.env` file

**No telemetry in Azure Monitor:**
- Copy and configure environment file: `cp sample.env .env`
- Check Application Insights connection string in `.env`
- Verify the connection string has the correct instrumentation key
- Allow a few minutes for telemetry to appear in Azure Portal
- Check the Live Metrics view for real-time data

## Test Automation

You can also integrate this test script into CI/CD pipelines or automated testing workflows:

```bash
# Example: Run tests and check exit code
node test/telemetry-test.js
if [ $? -eq 0 ]; then
    echo "All telemetry tests passed!"
else
    echo "Some tests failed - check telemetry configuration"
    exit 1
fi
```