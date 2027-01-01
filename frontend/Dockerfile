# Stage 1: Build React application
FROM node:24.13.0-bookworm-slim AS builder

WORKDIR /app

RUN npm install -g pnpm@10.34.5

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm build


# Stage 2: Serve production build
FROM nginx:stable-alpine AS runtime

RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx configuration template
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

# Only substitute our application environment variable
ENV NGINX_ENVSUBST_FILTER="^(NEXUS_API_KEY|NEXUS_ALLOWED_ORIGIN)$"

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]