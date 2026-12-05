FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production || true

COPY shared ./shared
COPY services/billing/package*.json ./services/billing/
RUN npm --prefix services/billing ci --only=production || npm --prefix services/billing install --only=production

COPY services/billing ./services/billing

WORKDIR /app/services/billing
EXPOSE 8005
CMD ["node", "index.js"]
