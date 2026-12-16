// Webpack compiles every `process.env` reference into a static object, so flags
// set at build time are baked in, but the live environment is only reachable
// through the renderer's node integration.
const runtime_env = (typeof window !== 'undefined' && window.process && window.process.env) || {}

module.exports = {
  // Flatpak sets 'container' on its own. Packagers whose updates come from a
  // package manager can set UHC_DISABLE_UPDATE_CHECK, either when building or
  // in the launcher's environment (flatpak: --env= in finish-args).
  updatesAreExternal: Boolean(
    process.env.UHC_DISABLE_UPDATE_CHECK ||
    runtime_env.UHC_DISABLE_UPDATE_CHECK ||
    runtime_env.container
  )
}
