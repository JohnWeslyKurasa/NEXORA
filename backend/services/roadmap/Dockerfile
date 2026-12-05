FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production || true

COPY shared ./shared
COPY services/roadmap/package*.json ./services/roadmap/
RUN npm --prefix services/roadmap ci --only=production || npm --prefix services/roadmap install --only=production

COPY services/roadmap ./services/roadmap

WORKDIR /app/services/roadmap
EXPOSE 8004
CMD ["node", "index.js"]
