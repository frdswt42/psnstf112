#!/bin/bash

# Friedenschwert NodeBB Theme - Quick Deploy Script
# Usage: ./deploy.sh /path/to/nodebb

set -e

if [ -z "$1" ]; then
    echo "Usage: ./deploy.sh /path/to/nodebb"
    echo "Example: ./deploy.sh /home/nodebb"
    exit 1
fi

NODEBB_PATH="$1"
THEME_PATH="$NODEBB_PATH/node_modules/nodebb-theme-friedenschwert"

echo "🚀 Deploying Friedenschwert theme to $NODEBB_PATH..."

# Check if NodeBB path exists
if [ ! -d "$NODEBB_PATH" ]; then
    echo "❌ NodeBB path not found: $NODEBB_PATH"
    exit 1
fi

# Create theme directory if it doesn't exist
mkdir -p "$THEME_PATH/scss"
mkdir -p "$THEME_PATH/public"
mkdir -p "$THEME_PATH/lib"
mkdir -p "$THEME_PATH/templates"

echo "📁 Copying theme files..."

# Copy core files
cp theme.json "$THEME_PATH/"
cp package.json "$THEME_PATH/"
cp theme.scss "$THEME_PATH/"
cp README.md "$THEME_PATH/"
cp INSTALLATION_GUIDE.md "$THEME_PATH/"

# Copy SCSS
cp scss/overrides.scss "$THEME_PATH/scss/"

# Copy JavaScript
cp public/client.js "$THEME_PATH/public/"

# Copy backend
cp lib/theme.js "$THEME_PATH/lib/"

echo "✅ Files copied!"
echo ""
echo "⚙️ Building theme..."
cd "$NODEBB_PATH"

# Clean cache
rm -rf .cache 2>/dev/null || true

# Build
npm run build || echo "⚠️ Build failed, trying restart anyway..."

echo ""
echo "🔄 Restarting NodeBB..."

if [ -f "./nodebb" ]; then
    ./nodebb restart
elif command -v pm2 &> /dev/null; then
    pm2 restart nodebb
else
    echo "⚠️ Could not find NodeBB restart method. Please restart manually:"
    echo "  cd $NODEBB_PATH"
    echo "  ./nodebb restart"
    exit 1
fi

echo ""
echo "✨ Deployment complete!"
echo ""
echo "🎉 Friedenschwert theme is now active!"
echo "Visit your forum to see the new theme."
echo ""
echo "💡 To activate in admin panel:"
echo "  1. Go to /admin/design/themes"
echo "  2. Find 'Friedenschwert'"
echo "  3. Click 'Enable'"
