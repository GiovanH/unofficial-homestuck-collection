// Webapp mod: when an image fails to load from the asset pack, try remote copies instead.
// Useful with a lite or partial asset pack.
let logger = console

const asset_pack_supplemental_href = 'https://file.garden/YOVpTKX47HhECOuA/AssetPack'

const fallback_final = {}
const fallback_known = {
  'archive/tbiy/The%20Baby%20Is%20You%20-%20Complete.mp3': [asset_pack_supplemental_href + '/The%20Baby%20Is%20You%20-%20Complete.mp3'],
  'archive/external/howdoilive.mp4': [asset_pack_supplemental_href + '/external/howdoilive.mp4'],
  'archive/external/rufio.mp4': [asset_pack_supplemental_href + '/external/rufio.mp4'],
  'archive/external/midnightcrew.mp4': [asset_pack_supplemental_href + '/external/midnightcrew.mp4'],
  'archive/external/bunny.mp4': [asset_pack_supplemental_href + '/external/bunny.mp4'],
  'archive/wizardyherbert/WH.epub': [asset_pack_supplemental_href + '/archive/wizardyherbert/WH.epub'],
  'images/trickster_sitegraphics/menu.swf': [asset_pack_supplemental_href + '/archive/trickster_menu.swf'],
  'extras/PS_titlescreen/PS_titlescreen.swf': [asset_pack_supplemental_href + '/PS_titlescreen.swf']
}

function packPath(media_url) {
  // "https://host/assets/storyfiles/x.gif" -> "storyfiles/x.gif", or undefined if not an asset pack url
  const root = window.webAppAssetPackHref
  return media_url.startsWith(root) ? media_url.slice(root.length) : undefined
}

function tryMapAndReplace(src, pattern, replacement) {
  return pattern.test(src) ? src.replace(pattern, replacement) : undefined
}

function mapToSupplemental(pack_path) {
  return tryMapAndReplace(pack_path,
    /^storyfiles\/(.+)\/Sfiles\/(.+?)\/\2/,
    asset_pack_supplemental_href + "/$1/$2/$2") ||
  tryMapAndReplace(pack_path,
    /^storyfiles\/(.+)\/(.+?)\/\2([0-9a-z_]+)?(\.swf|\.mp4|\.mp3)/,
    asset_pack_supplemental_href + "/$1/$2/$2$3$4") ||
  tryMapAndReplace(pack_path,
    /^storyfiles\/hs2\/(06276\/A6A6I1\.swf)/,
    asset_pack_supplemental_href + "/$1")
}

function mapToVizCanonical(pack_path) {
  // Path on the official site, e.g. "images/storyfiles/hs2/00001.gif"
  return tryMapAndReplace(pack_path, /^storyfiles\/(.+(?:\.gif|\.png|\.jpg))/, 'images/storyfiles/$1') ||
    tryMapAndReplace(pack_path, /^ryanquest\//, 'images/ryanquest/') ||
    tryMapAndReplace(pack_path, /^advimgs\//, 'images/advimgs/') ||
    tryMapAndReplace(pack_path, /^scraps\//, 'images/scraps/') ||
    tryMapAndReplace(pack_path, /^storyfiles\/hs2\/waywardvagabond\//, 'images/storyfiles/hs2/waywardvagabond/')
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]]
  }
}

function fallbacksFor(src_orig) {
  if (fallback_final[src_orig]) return fallback_final[src_orig]

  const pack_path = packPath(src_orig)
  let sources = [...(fallback_known[pack_path] || [])]

  if (pack_path) {
    const supplemental_src = mapToSupplemental(pack_path)
    const viz = mapToVizCanonical(pack_path)
    if (supplemental_src) {
      sources.push(supplemental_src)
    } else if (viz) {
      sources.push(
        "https://www.homestuck.com/" + viz,
        "https://mspaintadventures.com/" + viz,
        "https://file.garden/ZMykmy0EPHK4dlCG/" + viz,
        "https://homestuck.kici.moe/" + viz,
        "https://mspa.chadthundercock.com/" + viz.replace("images/", "mspa/")
      )
    }
  }

  sources = [...new Set(sources)]
  shuffle(sources)

  const wayback = 'https://web.archive.org/web/0im_/'
  sources = [...sources, ...sources.map(src => wayback + src), wayback + src_orig]

  fallback_final[src_orig] = sources
  return sources
}

function attachErrorHandler(img) {
  if (img.dataset.errorHandlerAttached) return
  img.dataset.errorHandlerAttached = 'true'
  img.dataset.src_orig = img.src

  img.addEventListener('load', (event) => {
    // Jump straight to the working source next time
    if (event.target.src != img.dataset.src_orig)
      fallback_final[img.dataset.src_orig] = [event.target.src]
  })

  img.addEventListener('error', (event) => {
    const sources = fallbacksFor(img.dataset.src_orig)
    const next = sources[sources.indexOf(event.target.src) + 1]
    if (next) {
      logger.warn("Failed to load", img.dataset.src_orig, "trying", next)
      img.src = next
    } else {
      logger.error("No next fallback image for", img.dataset.src_orig, sources)
    }
  })
}

const fallbackObserver = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return
      if (node.tagName === 'IMG') attachErrorHandler(node)
      if (node.querySelectorAll) node.querySelectorAll('img').forEach(attachErrorHandler)
    })
  })
})

module.exports = {
  title: "Fallbacks",
  summary: "If images fail to load from the asset pack, try to load them from other sources",
  author: "GiovanH",
  modVersion: 0.2,

  computed(api) { logger = api.logger },

  vueHooks: [{
    matchName: "HomestuckCollection",
    mounted() {
      fallbackObserver.observe(document.body, {
        childList: true,
        subtree: true
      })
    }
  }]
}
