#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# Locate Java 21
if [ -z "${JAVA_HOME:-}" ] && [ -d "/Users/test/Library/Java/JavaVirtualMachines/ms-21.0.10/Contents/Home" ]; then
  export JAVA_HOME="/Users/test/Library/Java/JavaVirtualMachines/ms-21.0.10/Contents/Home"
fi
if [ -n "${JAVA_HOME:-}" ]; then
  export PATH="$JAVA_HOME/bin:$PATH"
fi

# Locate Node (nvm)
if ! command -v npm >/dev/null 2>&1; then
  NVM_NODE="$(ls -d "$HOME"/.nvm/versions/node/*/bin 2>/dev/null | tail -n 1 || true)"
  if [ -n "$NVM_NODE" ]; then
    export PATH="$NVM_NODE:$PATH"
  fi
fi

echo "==> Building Angular frontend..."
cd "$ROOT_DIR/frontend"
if [ ! -d node_modules ]; then
  npm install
fi
npm run build

echo "==> Syncing Angular build into Java Spring Boot static resources..."
rm -rf "$ROOT_DIR/backend/src/main/resources/static"
mkdir -p "$ROOT_DIR/backend/src/main/resources/static"
cp -R "$ROOT_DIR/frontend/dist/trekk-frontend/browser/"* "$ROOT_DIR/backend/src/main/resources/static/"

echo "==> Packaging Java 21 Spring Boot backend with Gradle..."
cd "$ROOT_DIR/backend"
./gradlew --no-daemon -q bootJar

echo "==> Starting Trekk on http://localhost:2000 ..."
exec java -jar "$ROOT_DIR/backend/build/libs/trekk-server.jar"
