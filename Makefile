CONFIG_JSON_PATH = "${APPDATA}/unofficial-homestuck-collection/config.json"

.SECONDEXPANSION:
.SUFFIXES:

## Setup

-include .env
export ASSET_DIR ASSET_PACK_URL ASSET_PACK_HREF

# CI builds can pass extra yarn args
YARN_INSTALL_FLAGS ?=

default: test

# We do actually use a dummy install file to track this
install: package.json yarn.lock
	yarn install $(YARN_INSTALL_FLAGS)
	touch install

## Prep actions

.PHONY: clean
clean:
	# yarn cache clean
	-rm yarn-error.log
	-rm ./install src/imods.tar.gz
	-rm -r node_modules/.cache/
	-rm -r dist/ dist_electron/* dist_electron/*/

.PHONY: lint
lint: install
	yarn lint

## Intermediate files

SHARED_INTERMEDIATE=src/imods.tar.gz src/js/crc_imods.json

# Can't use make globbing for mods with spaces in path :(
IMODS_STALE := $(shell [ -f src/imods.tar.gz ] && find src/imods -newer src/imods.tar.gz -print -quit | grep -q . && echo imods-stale)

# really weird no-op target
.PHONY: imods-stale
imods-stale:

src/imods.tar.gz: $(IMODS_STALE)
	# cd src && tar -czf imods.tar.gz imods/
	cd src && tar -cf - imods/ | gzip -9 - > imods.tar.gz
# 	-jq '.appVersion = "2.0.0"' ${CONFIG_JSON_PATH} > ${CONFIG_JSON_PATH}.tmp
# 	-mv ${CONFIG_JSON_PATH}.tmp ${CONFIG_JSON_PATH}

src/js/crc_imods.json: src/imods.tar.gz
	yarn exec node src/js/validation.js src/imods/ src/js/crc_imods.json

# Webapp entry point
webapp/browser.js: webapp/browser.js.j2 package.json
	env APP_VERSION=`node -p "require('./package.json').version"` \
		jinja2 $< > $@

# src/js/crc_pack.json:
# 	yarn exec node src/js/validation.js "${ASSET_DIR}" src/js/crc_pack.json

## Running live

# Run 'rm src/imods.tar.gz; SERVE_FLAGS="--reset-last-version" make src/imods.tar.gz test' to make imods and pass --reset-last-version through
.PHONY: test
test: install ${SHARED_INTERMEDIATE}
	yarn run vue-cli-service electron:serve $(SERVE_FLAGS)

.PHONY: itest
itest:
	-rm src/imods.tar.gz
	SERVE_FLAGS="--reset-last-version" $(MAKE) src/imods.tar.gz test

# Webapp dev server on :8080, with the asset pack at ASSET_DIR served on :8413
# Run 'make serve ASSET_DIR="/path/to/Asset Pack V2"'
.PHONY: serve
serve: install webapp/browser.js
	test -n "${ASSET_DIR}" || (echo "Set ASSET_DIR to your asset pack directory" && false)
	env PORT=8413 ASSET_DIR="${ASSET_DIR}" node webapp/server.js & \
		trap "kill $$!" EXIT; \
		env UHC_WEBAPP=1 yarn run vue-cli-service serve webapp/browser.js

## Building output

.PHONY: build
build: install ${SHARED_INTERMEDIATE}
	env NODE_OPTIONS=--max_old_space_size=8192 \
		yarn run vue-cli-service electron:build

# Unpacked linux build for distro packagers who repackage the tree themselves
.PHONY: linux-dir
linux-dir: install ${SHARED_INTERMEDIATE}
	env NODE_OPTIONS=--max_old_space_size=8192 \
		yarn run vue-cli-service electron:build --linux dir \
		$(if $(ELECTRON_DIST),-c.electronDist="$(ELECTRON_DIST)") \
		$(if $(ELECTRON_VERSION),-c.electronVersion="$(ELECTRON_VERSION)")

.PHONY: publish-release
publish-release: install ${SHARED_INTERMEDIATE}
	env NODE_OPTIONS=--max_old_space_size=8192 \
		yarn run vue-cli-service electron:build -p always
	# Don't bundle non-unified NSIS builds
	-rm dist_electron/*-win-ia32.exe
	-rm dist_electron/*-win-x64.exe

# Build the webapp to dist/. Doesn't need the asset pack; host it with webapp/server.js
.PHONY: webapp
webapp: install webapp/browser.js
	env UHC_WEBAPP=1 NODE_OPTIONS=--max_old_space_size=8192 \
		yarn run vue-cli-service build webapp/browser.js

# Run 'make webapp-host ASSET_DIR="/path/to/Asset Pack V2"' to host a built webapp on :8080
.PHONY: webapp-host
webapp-host:
	env DIST_DIR=dist ASSET_DIR="${ASSET_DIR}" ASSET_PACK_URL="${ASSET_PACK_URL}" node webapp/server.js

.PHONY: docker
docker:
	docker build -t unofficial-homestuck-collection-web .

# E2E tests against a running webapp (make serve, make webapp-host, or docker), default http://localhost:8080
.PHONY: cypress
cypress:
	env ELECTRON_EXTRA_LAUNCH_ARGS=--mute-audio yarn run cypress run

## Release metadata

METAINFO = build/dev.bambosh.UnofficialHomestuckCollection.metainfo.xml
PYTHON ?= python3

# Add a release's notes to the flatpak metainfo. Defaults to the newest
# Run 'make metainfo-release TAG=v2.8.1' for a specific one
.PHONY: metainfo-release
metainfo-release:
	gh release view $(TAG) --json tagName,publishedAt,url,body \
		| "$(PYTHON)" build/add_metainfo_release.py --metainfo $(METAINFO)

# Flathub's validator. Only runs on linux/CI
.PHONY: metainfo-lint
metainfo-lint:
	flatpak run --command=flatpak-builder-lint org.flatpak.Builder appstream $(METAINFO)

.PHONY: help
help:
	grep -E '(^[^.#[:space:]].*:)|(##)' Makefile
