#!/bin/sh
set -e

echo "Running Prisma migrations (dev)..."
npx prisma migrate deploy

echo "Starting PacePals API server..."
npm start
