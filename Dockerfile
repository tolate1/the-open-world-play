FROM node:24.14.0-bookworm-slim AS build
WORKDIR /workspace/tow
COPY release/ release/
COPY online/extract-source.sh online/pages-quiet-match.mjs online/pages-build-feedback.mjs online/pages-*-part-* online/pages-*.sha256 online/
RUN bash online/extract-source.sh /workspace/source
WORKDIR /workspace/source
RUN npm ci --include=dev --no-audit --no-fund && npm run build

FROM node:24.14.0-bookworm-slim
WORKDIR /app
COPY --chown=node:node --from=build /workspace/source /app
ENV NODE_ENV=production \
    DEMO_PAYMENTS=0 \
    PUBLIC_URL=https://tolate1.github.io/the-open-world-play
USER node
EXPOSE 8080
CMD ["sh", "-c", "SERVER_PORT=${PORT:-8080} exec node --import tsx server/main.ts"]
