FROM node:24-alpine
WORKDIR /app
COPY package.json build.mjs server.mjs gateway.mjs recaptcha-server.mjs translation-server.mjs LICENSE-REACT.txt ./
COPY src ./src
COPY public ./public
RUN node build.mjs
ENV NODE_ENV=production PORT=3000
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
