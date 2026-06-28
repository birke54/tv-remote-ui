# syntax=docker/dockerfile:1

# ---- Build stage: produce the static PWA bundle --------------------------
FROM node:20-alpine AS build
WORKDIR /app

# Install deps first so this layer caches until package files change.
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Runtime stage: nginx serves the bundle + proxies /api ----------------
FROM nginx:1.27-alpine AS runtime

# The official nginx image renders /etc/nginx/templates/*.template through
# envsubst at startup. NGINX_ENVSUBST_FILTER restricts substitution to our
# GATEWAY_URL var so nginx's own $uri/$host/etc. are left untouched.
ENV GATEWAY_URL=http://localhost:8080 \
    NGINX_ENVSUBST_FILTER=GATEWAY_URL

COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
