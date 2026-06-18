#!/bin/bash

set -e

echo "============================================"
echo "  CKB Container Management System"
echo "  PT Cipta Krida Bahari"
echo "============================================"

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker tidak ditemukan. Install Docker terlebih dahulu."
    exit 1
fi

if ! command -v docker compose &> /dev/null && ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose tidak ditemukan."
    exit 1
fi

COMPOSE_CMD="docker compose"
if ! command -v docker compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
fi

echo ""
echo "🚀 Memulai aplikasi..."
echo ""

$COMPOSE_CMD up -d --build

echo ""
echo "⏳ Menunggu database siap..."
sleep 15

echo ""
echo "✅ Aplikasi berhasil dijalankan!"
echo ""
echo "📍 URL Akses:"
echo "   Frontend : http://localhost:3000"
echo "   Backend  : http://localhost:5000"
echo "   API Docs : http://localhost:5000/health"
echo ""
echo "🔐 Default Login:"
echo "   Admin   : admin / admin123"
echo "   Manager : manager / manager123"
echo "   Staff   : staff / staff123"
echo ""
echo "📊 Lihat logs: docker compose logs -f"
echo "🛑 Stop      : docker compose down"
echo ""
