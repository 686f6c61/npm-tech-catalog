FROM node:22-alpine AS build
WORKDIR /app

# Build-time public identifier de GlitchTip. Lo recibimos desde Coolify
# y lo usamos para sustituir el placeholder en demo/index.html.
ARG GLITCHTIP_DSN=
ENV GLITCHTIP_DSN=$GLITCHTIP_DSN

COPY . .
WORKDIR /app/demo
RUN npm install
RUN node build.js
RUN if [ -n "$GLITCHTIP_DSN" ]; then \
      sed -i "s|__GLITCHTIP_DSN__|$GLITCHTIP_DSN|g" index.html; \
    fi

FROM nginxinc/nginx-unprivileged:alpine
USER root
COPY --from=build --chown=nginx:nginx /app/demo/ /usr/share/nginx/html/
RUN printf 'server {\n  listen 8080;\n  listen [::]:8080;\n  server_name _;\n  root /usr/share/nginx/html;\n  index index.html;\n  server_tokens off;\n  gzip on;\n  gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;\n  location / {\n    try_files $uri $uri/ /index.html;\n  }\n  add_header X-Frame-Options "SAMEORIGIN" always;\n  add_header X-Content-Type-Options "nosniff" always;\n}\n' > /etc/nginx/conf.d/default.conf \
    && chown nginx:nginx /etc/nginx/conf.d/default.conf \
    && chmod 644 /etc/nginx/conf.d/default.conf \
    && chmod -R a+rX /usr/share/nginx/html
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
CMD ["nginx", "-g", "daemon off;"]
