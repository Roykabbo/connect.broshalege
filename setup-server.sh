#!/bin/bash
set -e

APP_DIR="/opt/broshalege"
VPS_IP="72.61.255.22"

echo "=============================="
echo "  BroShaLege Server Setup"
echo "=============================="

# ── 1. System packages ──────────────────────────────────────────────────────
echo "[1/9] Installing system dependencies..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl

# ── 2. Node.js 22 ───────────────────────────────────────────────────────────
echo "[2/9] Installing Node.js 22..."
if ! node --version 2>/dev/null | grep -q "v22"; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
node --version

# ── 3. pnpm + PM2 ───────────────────────────────────────────────────────────
echo "[3/9] Installing pnpm and PM2..."
npm install -g pnpm@10 pm2 --silent

# ── 4. Start PostgreSQL + Redis via Docker Compose ──────────────────────────
echo "[4/9] Starting PostgreSQL and Redis..."
cd "$APP_DIR"
docker compose up -d
echo "Waiting for PostgreSQL to be ready..."
for i in $(seq 1 30); do
  if docker compose exec -T postgres pg_isready -U postgres &>/dev/null 2>&1; then
    echo "PostgreSQL is ready."
    break
  fi
  echo "  attempt $i/30..."
  sleep 2
done

# ── 5. Create backend .env ───────────────────────────────────────────────────
echo "[5/9] Writing backend .env..."
JWT_SECRET=$(openssl rand -hex 64)
cat > "$APP_DIR/backend/.env" <<EOF
DATABASE_URL="postgresql://postgres:password@localhost:5432/broshalege?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="$JWT_SECRET"
JWT_ACCESS_EXPIRY=900
JWT_REFRESH_EXPIRY=2592000
NODE_ENV="production"
PORT=3000
CORS_ORIGINS="http://$VPS_IP:3001"
UPLOAD_DIR="./uploads"
SMTP_HOST=""
SMTP_PORT=587
SMTP_USER=""
SMTP_PASSWORD=""
EMAIL_FROM="noreply@broshalege.com"
VAPID_PUBLIC_KEY=""
VAPID_PRIVATE_KEY=""
VAPID_CONTACT_EMAIL="admin@broshalege.com"
EOF
echo "  JWT_SECRET generated."

# Create uploads directory
mkdir -p "$APP_DIR/backend/uploads"

# ── 6. Create frontend .env ──────────────────────────────────────────────────
echo "[6/9] Writing frontend .env..."
cat > "$APP_DIR/frontend-web/.env" <<EOF
NEXT_PUBLIC_API_URL=http://$VPS_IP:3000
EOF

# ── 7. Install dependencies & generate Prisma client ────────────────────────
echo "[7/9] Installing dependencies..."
cd "$APP_DIR"
pnpm install --frozen-lockfile

echo "  Generating Prisma client..."
pnpm db:generate

echo "  Running database migrations..."
cd "$APP_DIR/backend"
npx prisma migrate deploy

# ── 8. Build backend & frontend ──────────────────────────────────────────────
echo "[8/9] Building backend and frontend..."
cd "$APP_DIR"
pnpm build:backend
pnpm build:frontend

# ── 9. Start with PM2 ────────────────────────────────────────────────────────
echo "[9/9] Starting services with PM2..."
pm2 start "$APP_DIR/ecosystem.config.js"
pm2 save

# Set PM2 to restart on system reboot
env PATH=$PATH:/usr/bin pm2 startup systemd -u root --hp /root
pm2 save

echo ""
echo "=============================="
echo "  Deployment complete!"
echo "=============================="
echo "  Backend:  http://$VPS_IP:3000"
echo "  Frontend: http://$VPS_IP:3001"
echo ""
pm2 list
