#!/bin/bash

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Toy LLM Platform Startup ===${NC}"

# 1. Cleanup existing processes
echo "Cleaning up ports 8000 (backend) and 3000 (frontend)..."
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:3000 | xargs kill -9 2>/dev/null

# 2. Start Backend
echo -e "${GREEN}Starting Backend...${NC}"
cd backend
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

# Start uvicorn in background and redirect logs
uvicorn main:app --reload --port 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend process started (PID: $BACKEND_PID). Logs: backend.log"

# 3. Verify Backend Health
echo "Waiting for backend to be ready..."
MAX_RETRIES=30
COUNT=0
BACKEND_READY=false

while [ $COUNT -lt $MAX_RETRIES ]; do
    if curl -s http://localhost:8000/health > /dev/null; then
        BACKEND_READY=true
        break
    fi
    sleep 1
    echo -n "."
    COUNT=$((COUNT+1))
done
echo ""

if [ "$BACKEND_READY" = true ]; then
    echo -e "${GREEN}✔ Backend is READY!${NC}"
else
    echo -e "${RED}✘ Backend failed to start within $MAX_RETRIES seconds.${NC}"
    echo "Check backend.log for details:"
    tail -n 10 ../backend.log
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# 4. Start Frontend
echo -e "${GREEN}Starting Frontend...${NC}"
cd ../frontend
# Start Next.js
npm run dev &
FRONTEND_PID=$!

# 5. Verify Frontend (Optional, just wait a bit or check port)
echo "Waiting for frontend to initialize..."
while ! nc -z localhost 3000; do   
  sleep 0.5
done
echo -e "${GREEN}✔ Frontend is listening on port 3000!${NC}"

# 6. Open Browser
echo "Opening browser..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    open http://localhost:3000
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open http://localhost:3000
fi

echo -e "${GREEN}=== System Fully Operational ===${NC}"
echo "Press Ctrl+C to stop all services."

# Trap to kill processes on exit
trap "echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM

# Keep script running to maintain processes
wait
