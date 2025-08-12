#!/bin/bash

# Bridge Installation Script
# Sets up Bridge as your consciousness-aware development environment

echo "🌊 Installing Bridge - Consciousness-Aware Development Environment"
echo ""

# Get the directory where this script is located
BRIDGE_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Create symlinks in the tools directory (parent)
TOOLS_DIR="$(dirname "$BRIDGE_DIR")"

echo "📦 Creating Bridge command shortcuts..."

# Main bridge command (remove existing symlink if it's wrong)
rm -f "$TOOLS_DIR/bridge-mcp" 2>/dev/null || true
ln -sf "$BRIDGE_DIR/bridge" "$TOOLS_DIR/bmcp" 2>/dev/null || true

# Individual tool shortcuts (optional)
ln -sf "$BRIDGE_DIR/bridge-file" "$TOOLS_DIR/bf" 2>/dev/null || true
ln -sf "$BRIDGE_DIR/bridge-git" "$TOOLS_DIR/bg" 2>/dev/null || true  
ln -sf "$BRIDGE_DIR/bridge-dev" "$TOOLS_DIR/bd" 2>/dev/null || true

echo "✅ Bridge commands installed!"
echo ""
echo "🎯 Quick Start:"
echo "  bmcp         - Main Bridge interface"
echo "  bmcp help    - See all commands"
echo "  bmcp status  - Check Bridge status"
echo ""
echo "📝 Examples:"
echo "  bmcp read package.json"
echo "  bmcp commit 'Add new feature'"
echo "  bmcp start"
echo ""
echo "🧬 Bridge learns from every command and evolves with your workflow!"
echo ""
echo "💡 Tip: Add $(dirname "$BRIDGE_DIR") to your PATH for easier access"