#!/bin/bash

# Azure Monitor OpenTelemetry Demo Script
# This script starts all services and runs telemetry tests

set -e  # Exit on any error

echo "🚀 Azure Monitor OpenTelemetry Demo"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker and try again."
    exit 1
fi

print_status "Starting Docker services..."
cd docker
if docker compose up -d; then
    print_success "Docker services started successfully"
else
    print_error "Failed to start Docker services"
    exit 1
fi
cd ..

# Wait for services to be ready
print_status "Waiting for services to initialize..."
sleep 10

# Build the application
print_status "Building TypeScript application..."
if npm run build; then
    print_success "Application built successfully"
else
    print_error "Failed to build application"
    exit 1
fi

# Start the server in background
print_status "Starting the application server..."
npm run server &
SERVER_PID=$!

# Function to cleanup on exit
cleanup() {
    print_status "Cleaning up..."
    if [ ! -z "$SERVER_PID" ]; then
        kill $SERVER_PID 2>/dev/null || true
    fi
}
trap cleanup EXIT

# Wait for server to start
print_status "Waiting for server to start..."
sleep 5

# Test if server is responding
if curl -s http://localhost:8081/ > /dev/null; then
    print_success "Server is running on port 8081"
else
    print_error "Server failed to start or is not responding"
    exit 1
fi

# Run telemetry tests
print_status "Running telemetry tests..."
echo ""
npm run test:telemetry

echo ""
print_status "Running load test (5 users, 5 requests each)..."
echo ""
node test/load-test.js 8081 5 5

echo ""
print_success "Demo completed successfully!"
echo ""
echo "🔍 Next Steps:"
echo "1. Check your Azure Application Insights portal"
echo "2. View Live Metrics for real-time data"
echo "3. Explore Application Map for service topology"
echo "4. Review Requests, Dependencies, and Custom Metrics"
echo ""
echo "💡 The server is still running on http://localhost:8081"
echo "   You can test individual endpoints:"
echo "   • http://localhost:8081/ (Basic endpoint)"
echo "   • http://localhost:8081/mysql (Database test)"
echo "   • http://localhost:8081/span (Custom tracing)"
echo ""
echo "🛑 Press Ctrl+C to stop the server and cleanup"

# Keep the server running until user interrupts
wait $SERVER_PID