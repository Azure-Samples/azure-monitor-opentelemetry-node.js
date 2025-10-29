# Azure Monitor OpenTelemetry for Node.js
Sample app demonstrating how to instrument your application with Azure Monitor OpenTelemetry.


## How to run the sample app

1. Install all dependencies.
 ```bash
    npm install
```
2. Copy the sample environment file and update it with your Azure Application Insights Connection String and other configuration values.
 ```bash
    cp sample.env .env
```
   Then edit `.env` file with your Application Insights Connection String and Azure Event Hub name and host.
3. Start Docker running following command inside docker folder.
    ```bash
    docker compose up 
    ```
4. Build project 
    ```bash
    npm run build
    ```
5. Start server 
    ```bash
    npm run server
    ```
    The server will start on port 8081.

6. Start client 
    ```bash
    npm run client
    ```

7. Telemetry should be available and visible in Azure Portal in Application Resource which connection string was provided. To visualize telemetry exported through OTLP to Zipkin, you can use http://localhost:9411/zipkin

## Testing OpenTelemetry

To verify that OpenTelemetry is working and generating telemetry data for Azure Monitor, use the provided test scripts:

### Basic Telemetry Test
```bash
npm run test:telemetry
```
This script tests all endpoints and validates that telemetry is being generated correctly.

### Load Testing
```bash
npm run test:load
```
Generates higher volume traffic with multiple concurrent users to create substantial telemetry data.

### Custom Load Test
```bash
# Custom parameters: port, concurrent users, requests per user  
node test/load-test.js 8081 10 20
```

The tests will generate various types of telemetry data including:
- HTTP requests and responses
- Database dependencies (MySQL, MongoDB, PostgreSQL, Redis)
- External HTTP dependencies  
- Custom spans and traces
- Exception telemetry
- Custom metrics



## Resources


- [OpenTelemetry Overview](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-overview)
- [Getting Started](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=nodejs)
