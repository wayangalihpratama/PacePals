FROM node:20-alpine

# Prisma requires OpenSSL to be present on Alpine
RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma

RUN npm install
RUN npx prisma generate

COPY . .

RUN npm run build

EXPOSE 3001

COPY start.sh ./start.sh
RUN chmod +x ./start.sh

CMD ["sh", "start.sh"]
