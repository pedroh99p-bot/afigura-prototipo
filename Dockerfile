# Pacote para o Coolify (ou qualquer servidor com Docker). A chave do Asaas NÃO entra aqui: vai como variável do servidor, só na hora de rodar.
FROM node:24-alpine AS monta
WORKDIR /site
ENV NEXT_TELEMETRY_DISABLED=1 PACOTE=1 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /site
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 PUBLICADO=1
# clientes, pedidos e visitas moram aqui. No Coolify, ligar um Persistent Storage em /dados: sem ele, tudo some a cada publicação
RUN mkdir /dados && chown node:node /dados && chmod 700 /dados
ENV DADOS_DIR=/dados
COPY --from=monta --chown=node:node /site/.next/standalone ./
COPY --from=monta --chown=node:node /site/.next/static ./.next/static
COPY --from=monta --chown=node:node /site/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD wget -qO /dev/null http://127.0.0.1:3000/robots.txt || exit 1
CMD ["node", "server.js"]
