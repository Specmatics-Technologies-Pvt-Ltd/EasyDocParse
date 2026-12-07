# EasyDocParse API. Build from the repository root, with the speccore submodule checked out:
#   docker build -f api/Dockerfile -t easydocparse-api .
FROM node:20-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY speccore/packages/core/package.json speccore/packages/core/
COPY api/package.json api/
# Dev dependencies are kept: the service runs its TypeScript directly through tsx.
RUN npm ci --include=dev --workspace @speccore/core --workspace @easydocparse/api --include-workspace-root --no-audit --no-fund
COPY speccore/packages/core speccore/packages/core
COPY api api
USER node
ENV PORT=8787
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node_modules/.bin/tsx", "api/src/main.ts"]
