# syntax=docker/dockerfile:1
# Multi-stage image: the build tools stay in the first stage, the runtime image holds only what runs.
# Node example; a Maven variant is at the end of the file.
# Pin the base images by digest for reproducible builds (FROM node:24-bookworm-slim@sha256:...);
# Dependabot's "docker" ecosystem keeps tags and digests current.

ARG NODE_VERSION=24

# Stage 1: build. Dependencies before the source, so the dependency layer stays cached
# while only the code changes.
FROM node:${NODE_VERSION}-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: runtime. No compiler, no dev dependencies, no source.
FROM node:${NODE_VERSION}-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
# Files stay owned by root: the process can read its code but not rewrite it.
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# Never run as root. The official Node image ships the unprivileged "node" user.
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]

# Maven variant (replace both stages):
#   FROM maven:3.9-eclipse-temurin-25 AS build
#   WORKDIR /app
#   COPY pom.xml .
#   RUN mvn -B dependency:go-offline
#   COPY src ./src
#   RUN mvn -B package -DskipTests        # the tests already ran in CI
#   FROM eclipse-temurin:25-jre-noble AS runtime
#   WORKDIR /app
#   COPY --from=build /app/target/<artifact>-*.jar app.jar   # name it: there may be two jars
#   USER 1000:1000
#   ENTRYPOINT ["java", "-jar", "/app/app.jar"]
