#!/bin/bash

echo "========================================"
echo "  Ayushman Mitra - Starting Server"
echo "========================================"
echo ""
echo "Checking for Python..."

if command -v python3 &> /dev/null; then
    echo "Python 3 found! Starting server..."
    echo ""
    echo "Server will start at: http://localhost:8000"
    echo ""
    echo "Press Ctrl+C to stop the server"
    echo ""
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "Python found! Starting server..."
    echo ""
    echo "Server will start at: http://localhost:8000"
    echo ""
    echo "Press Ctrl+C to stop the server"
    echo ""
    python -m http.server 8000
else
    echo "Python not found!"
    echo ""
    echo "Please install Python or use one of these options:"
    echo "1. Install Python from https://www.python.org/"
    echo "2. Use VS Code Live Server extension"
    echo "3. Open index.html directly in browser"
    echo ""
    read -p "Press Enter to exit..."
fi

