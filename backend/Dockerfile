FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm config set fetch-retries 5 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retry-maxtimeout 120000 \
 && npm config set fetch-timeout 600000 \
 && npm ci --omit=dev --no-audit --fund=false

COPY src ./src

EXPOSE 3000
CMD ["node", "src/server.js"]