FROM node
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY shared ./shared
COPY gateway/package*.json ./gateway/
RUN npm install

COPY gateway ./gateway

WORKDIR /app/gateway
EXPOSE 8000
CMD ["node", "start"]
