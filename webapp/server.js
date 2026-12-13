// The Unofficial Homestuck Collection. GPL-3.0-or-later with additional terms; see LICENSE and NOTICE.

const http = require('http')
const fs = require('fs')
const path = require('path')
const handler = require('serve-handler')

const PORT = process.env.PORT || 8080
const DIST_DIR = process.env.DIST_DIR
const ASSET_DIR = process.env.ASSET_DIR
const ASSET_PACK_URL = process.env.ASSET_PACK_URL && process.env.ASSET_PACK_URL.replace(/\/?$/, '/')
const IMODS_DIR = process.env.IMODS_DIR || path.join(__dirname, '../src/imods')

const ASSETS_PREFIX = '/assets/'
const IMODS_PREFIX = 'archive/imods/'

function crawl(dir) {
  // {name: true} for files, {name: {...}} for directories
  const tree = {}
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (entry.name == '.git' || entry.name == 'node_modules') continue
    const full = path.join(dir, entry.name)
    const is_dir = entry.isDirectory() || (entry.isSymbolicLink() && fs.statSync(full).isDirectory())
    tree[entry.name] = is_dir ? crawl(full) : true
  }
  return tree
}

function crawlIfExists(dir) {
  return (dir && fs.existsSync(dir)) ? crawl(dir) : {}
}

// ponytail: crawled once at startup; restart to pick up new mods
const modtree = JSON.stringify({
  mods: crawlIfExists(ASSET_DIR && path.join(ASSET_DIR, 'mods')),
  archive: {imods: crawlIfExists(IMODS_DIR)}
})

function localFile(root, rel_path) {
  // Absolute path of rel_path under root if it's an existing file, else undefined
  if (!root) return undefined
  const base = path.resolve(root)
  const full = path.join(base, rel_path)
  if (full != base && !full.startsWith(base + path.sep)) return undefined
  try {
    return fs.statSync(full).isFile() ? full : undefined
  } catch {
    return undefined
  }
}

function serveFrom(req, res, root, url_path) {
  req.url = url_path
  return handler(req, res, {public: root, directoryListing: false, symlinks: true, cleanUrls: false})
}

function serveAsset(req, res, url_path) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  const raw = url_path.slice(ASSETS_PREFIX.length) // still URL-encoded
  const rel = decodeURIComponent(raw)

  if (rel == '_modtree.json') {
    res.setHeader('Content-Type', 'application/json')
    return res.end(modtree)
  }

  const [root, sub, sub_raw] = rel.startsWith(IMODS_PREFIX)
    ? [IMODS_DIR, rel.slice(IMODS_PREFIX.length), raw.slice(IMODS_PREFIX.length)]
    : [ASSET_DIR, rel, raw]
  const file = localFile(root, sub)

  if (file && /\.html?$/i.test(file)) {
    // Some pack pages (e.g. Openbound) link assets:// directly, which only Electron understands
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.end(fs.readFileSync(file, 'utf8').replace(/assets:\/\//g, ASSETS_PREFIX))
  } else if (file) {
    return serveFrom(req, res, root, '/' + sub_raw)
  } else if (ASSET_PACK_URL) {
    res.writeHead(302, {Location: ASSET_PACK_URL + raw})
    return res.end()
  }
  res.writeHead(404)
  res.end()
}

function serveApp(req, res, url_path) {
  if (!DIST_DIR) {
    res.writeHead(404)
    return res.end()
  }
  const rel = decodeURIComponent(url_path)
  // Missing chunks must 404, not get the app page, or stale clients break confusingly
  if (localFile(DIST_DIR, rel) || /^\/(js|css)\//.test(rel)) {
    return serveFrom(req, res, DIST_DIR, url_path)
  }
  // Everything else is a client-side route
  return serveFrom(req, res, DIST_DIR, '/index.html')
}

const server = http.createServer((req, res) => {
  let url_path
  try {
    url_path = new URL(req.url, 'http://localhost').pathname
    decodeURIComponent(url_path)
  } catch {
    res.writeHead(400)
    return res.end()
  }
  const serve = url_path.startsWith(ASSETS_PREFIX) ? serveAsset : serveApp
  Promise.resolve(serve(req, res, url_path)).catch(e => {
    console.error(req.url, e)
    if (!res.headersSent) res.writeHead(500)
    res.end()
  })
})

server.listen(PORT, () => {
  console.log(`Serving on http://localhost:${PORT}/`)
  console.log(`  app:    ${DIST_DIR || '(none)'}`)
  console.log(`  assets: ${ASSET_DIR || '(none)'}${ASSET_PACK_URL ? `, falling back to ${ASSET_PACK_URL}` : ''}`)
  console.log(`  imods:  ${IMODS_DIR}`)
})
