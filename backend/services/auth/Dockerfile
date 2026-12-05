FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production || true

COPY shared ./shared
COPY services/auth/package*.json ./services/auth/
RUN npm --prefix services/auth ci --only=production || npm --prefix services/auth install --only=production

COPY services/auth ./services/auth

WORKDIR /app/services/auth
EXPOSE 8001
CMD ["node", "index.js"]
