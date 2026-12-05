FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production || true

COPY shared ./shared
COPY services/interview/package*.json ./services/interview/
RUN npm --prefix services/interview ci --only=production || npm --prefix services/interview install --only=production

COPY services/interview ./services/interview

WORKDIR /app/services/interview
EXPOSE 8003
CMD ["node", "index.js"]
