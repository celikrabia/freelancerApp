#!/bin/bash

echo "📋 AI Freelancer Platform Logları"
echo ""

echo "🔧 Backend Logları:"
echo "=================="
if [ -f "backend/backend.log" ]; then
    tail -20 backend/backend.log
else
    echo "❌ Backend log dosyası bulunamadı"
fi

echo ""
echo "🎨 Frontend Logları:"
echo "==================="
if [ -f "frontend/frontend.log" ]; then
    tail -20 frontend/frontend.log
else
    echo "❌ Frontend log dosyası bulunamadı"
fi

echo ""
echo "📊 Canlı Log İzleme:"
echo "==================="
echo "Backend loglarını canlı izlemek için: tail -f backend/backend.log"
echo "Frontend loglarını canlı izlemek için: tail -f frontend/frontend.log" 