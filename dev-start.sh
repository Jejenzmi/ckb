#!/bin/bash
# Jalankan di mode development (tanpa Docker, perlu Node.js & PostgreSQL lokal)

echo "======================================"
echo "  CKB CMS - Development Mode"
echo "======================================"

# Start PostgreSQL via Docker saja
docker run -d \
  --name ckb-postgres-dev \
  -e POSTGRES_USER=ckbadmin \
  -e POSTGRES_PASSWORD=ckbpassword123 \
  -e POSTGRES_DB=ckb_cms \
  -p 5432:5432 \
  postgres:15-alpine 2>/dev/null || echo "PostgreSQL sudah berjalan"

echo "⏳ Menunggu database..."
sleep 5

# Setup backend
echo "📦 Install backend dependencies..."
cd backend
npm install 2>/dev/null
npx prisma generate
npx prisma migrate dev --name init 2>/dev/null || npx prisma migrate deploy
npx ts-node prisma/seed.ts 2>/dev/null || true

echo "🚀 Start backend (port 5000)..."
npm run dev &
BACKEND_PID=$!

# Setup frontend
cd ../frontend
echo "📦 Install frontend dependencies..."
npm install 2>/dev/null

echo "🚀 Start frontend (port 3000)..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Development server berjalan!"
echo "   Frontend : http://localhost:3000"
echo "   Backend  : http://localhost:5000"
echo ""
echo "Tekan Ctrl+C untuk stop"
wait $BACKEND_PID $FRONTEND_PID
