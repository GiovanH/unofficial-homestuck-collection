# This docker file is for the self-hosted webapp. You only need this to host a web server: you DO NOT need it to run the standalone collection app.

# Unzipped assets pack should be mounted at /assetpack:
#
# docker build -t unofficial-homestuck-collection-web .
# docker run -p 8080:8080 -v "/path/to/Asset Pack V2:/assetpack:ro" unofficial-homestuck-collection-web
#
# TODO: Set ASSET_PACK_URL to redirect requests for assets missing from /assetpack to a remote copy (CDN).

FROM node:18-bookworm AS build
WORKDIR /app

# j2 template builder, for browser.js.j2
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3-venv \
  && rm -rf /var/lib/apt/lists/* \
  && python3 -m venv /opt/j2 \
  && /opt/j2/bin/pip install --no-cache-dir jinja2-cli

ENV PATH=/opt/j2/bin:$PATH

# Yarn build
# Scripts are electron-only (electron-builder install-app-deps, electron binary download)
ENV YARN_INSTALL_FLAGS="--frozen-lockfile --ignore-scripts"
# Install from only the files it needs, so source changes don't bust the layer cache
COPY package.json yarn.lock Makefile ./
RUN make install

# hack: trick vue-cli
RUN echo electron > node_modules/electron/path.txt

COPY . .

RUN make webapp

# Server
FROM node:18-alpine
WORKDIR /app

RUN npm install --no-save --no-package-lock serve-handler@6.1.5

COPY --from=build /app/dist ./dist
COPY webapp/server.js ./webapp/server.js
COPY src/imods ./src/imods

ENV PORT=8080 DIST_DIR=/app/dist ASSET_DIR=/assetpack
VOLUME /assetpack
EXPOSE 8080
CMD ["node", "webapp/server.js"]
