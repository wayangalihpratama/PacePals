#!/bin/bash
set -e

# Colors for output decoration
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}===> Running PacePals Test Suite <===${NC}"

# 1. Run Backend Test Suite (inside Docker container)
echo -e "\n${GREEN}[1/2] Running Backend API Tests (Docker)...${NC}"
if docker compose exec -T backend npm test; then
  echo -e "${GREEN}✓ Backend tests passed successfully!${NC}"
else
  echo -e "${RED}✗ Backend tests failed.${NC}"
  exit 1
fi

# 2. Run Mobile Client Test Suite (local node test runner)
echo -e "\n${GREEN}[2/2] Running Mobile App Tests...${NC}"
cd mobile
if npm test; then
  echo -e "${GREEN}✓ Mobile app tests passed successfully!${NC}"
else
  echo -e "${RED}✗ Mobile app tests failed.${NC}"
  exit 1
fi

echo -e "\n${GREEN}===> All PacePals test suites passed! 🎉 <===${NC}"
