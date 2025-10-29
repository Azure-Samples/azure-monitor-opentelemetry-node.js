# GitHub Workflows

This directory contains GitHub Actions workflows for continuous integration and testing.

## 🔄 CI Workflow (`ci.yml`)

### Overview
The main CI workflow builds the project, starts database services, runs the application server, and executes comprehensive OpenTelemetry tests.

### Triggers
- **Push** to `main` or `develop` branches
- **Pull requests** targeting `main` branch  
- **Manual dispatch** via GitHub UI

### Test Matrix
- **Node.js versions**: 18.x, 20.x
- **Platform**: ubuntu-latest
- **Services**: MySQL, PostgreSQL, MongoDB, Redis

### What It Tests

#### 🏗️ Build Process
- TypeScript compilation
- Dependency installation
- Build artifact verification

#### 🧪 Application Testing
- **Basic HTTP endpoints** - Server responsiveness
- **Database integrations** - MySQL, PostgreSQL, MongoDB, Redis connections
- **External HTTP calls** - Outbound request handling
- **Custom spans** - OpenTelemetry span creation
- **Exception handling** - Error telemetry generation
- **Custom metrics** - Performance counter tracking

#### 📊 Telemetry Validation
- HTTP request/response traces
- Database dependency calls
- External service dependencies  
- Custom application spans
- Exception telemetry
- Custom performance metrics
- Distributed tracing data

### Workflow Steps

1. **Setup** - Checkout code, install Node.js and dependencies
2. **Build** - Compile TypeScript project
3. **Service Startup** - Initialize database services via GitHub Actions services
4. **Environment Setup** - Configure connection strings and environment variables
5. **Server Launch** - Start application server in background
6. **Test Execution** - Run telemetry test suite
7. **Result Processing** - Generate test summaries and artifacts
8. **Cleanup** - Stop services and upload artifacts

### Success Criteria

The workflow **passes** when:
- ✅ TypeScript compiles without errors
- ✅ All database services start successfully  
- ✅ Application server responds on port 8081
- ✅ All 9 telemetry test endpoints return expected responses
- ✅ No exceptions during test execution

The workflow **fails** when:
- ❌ TypeScript compilation errors
- ❌ Database service startup failures
- ❌ Server startup timeout
- ❌ Any telemetry test endpoint fails
- ❌ Unexpected errors during execution

### Artifacts

After each run, the workflow uploads:
- `test-output.log` - Complete console output from test execution
- `test-summary.md` - Formatted test results and analysis
- `out/` - Compiled TypeScript build artifacts

### Test Summary Format

The workflow generates a comprehensive GitHub Actions summary including:
- ✅/❌ Overall test status
- 🕐 Execution timestamps
- 📊 Individual endpoint results
- 🔍 Telemetry types generated
- 📈 Performance metrics
- 🐛 Failure analysis (if applicable)

### Environment Variables

The workflow sets up test-appropriate environment variables:
```bash
# Database connections (using GitHub Actions services)
MYSQL_CONNECTION_STRING=mysql://testuser:testpassword@localhost:3306/opentelemetry-tests
POSTGRES_CONNECTION_STRING=postgresql://admin:mypassword@localhost:5432/test_db
MONGODB_CONNECTION_STRING=mongodb://root:example@localhost:27017
REDIS_CONNECTION_STRING=redis://localhost:6379

# Azure Monitor (dummy values for CI)
APPLICATIONINSIGHTS_CONNECTION_STRING=InstrumentationKey=dummy-key-for-ci;...
AZURE_CLIENT_ID=dummy-client-id
```

### Optional Docker Compose Job

The workflow includes a disabled Docker Compose integration test job that can be enabled by setting `if: true`. This job:
- Starts all services via `docker-compose up`
- Runs tests against containerized services
- Provides an alternative testing approach

### Debugging Failed Runs

When tests fail:

1. **Check the workflow summary** - View the generated test summary in the GitHub Actions UI
2. **Download artifacts** - Get detailed logs and build outputs
3. **Review service logs** - Check individual database service startup
4. **Examine test output** - Look for specific endpoint failures
5. **Verify environment** - Ensure all required environment variables are set

### Local Testing

To run the same tests locally:
```bash
# Start services
cd docker && docker-compose up -d

# Build and test
npm ci
npm run build
npm run server &
npm run test:telemetry
```

### Performance Expectations

Typical workflow execution times:
- **Setup & Build**: ~2-3 minutes
- **Service Startup**: ~1-2 minutes  
- **Test Execution**: ~30-60 seconds
- **Total Runtime**: ~4-6 minutes

The workflow is optimized for reliability over speed, with generous timeouts and health checks to ensure stable test results.