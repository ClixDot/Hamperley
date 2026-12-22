# Hamperley website and dashboard: production image for Coolify (or any Docker host).
# Content, logins and uploads are saved in /data. Mount a persistent volume there,
# or everything changed in the dashboard is lost on the next deploy.

# 1) Build
FROM node:22-alpine AS build
WORKDIR /src/app
COPY app/package.json app/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY app/ ./
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

# 2) Run
FROM node:22-alpine
WORKDIR /srv/app
ENV NODE_ENV=production PORT=3000 EXTRA_PORT=80 DATA_DIR=/data
COPY --from=build /src/app/package.json ./
COPY --from=build /src/app/node_modules ./node_modules
COPY --from=build /src/app/dist ./dist
COPY --from=build /src/app/server ./server
COPY --from=build /src/app/src/content ./src/content
VOLUME /data
# Listens on 80 and 3000, so it works whichever port Coolify is set to.
EXPOSE 80 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" >/dev/null 2>&1 || exit 1
CMD ["node", "server/index.mjs"]
