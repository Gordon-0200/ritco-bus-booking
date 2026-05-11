FROM node:20-alpine
WORKDIR /app

COPY . ./

ENV PORT=8081
ENV BACKEND_URL=http://backend:8080

EXPOSE 8081

CMD ["node", "dev-server.js"]
