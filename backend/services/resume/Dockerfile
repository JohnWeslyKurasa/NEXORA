FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production || true

COPY shared ./shared
COPY services/resume/package*.json ./services/resume/
RUN npm --prefix services/resume ci --only=production || npm --prefix services/resume install --only=production

COPY services/resume ./services/resume

WORKDIR /app/services/resume
EXPOSE 8002
CMD ["node", "index.js"]
