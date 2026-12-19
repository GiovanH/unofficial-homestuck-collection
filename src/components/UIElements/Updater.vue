<template>
  <div class="banner app" v-if="appHasUpdate && !dismissed">
    <p><a :href="appLatestRelease.html_url">Version {{appLatestReleaseSemver}} is now available!<br />Click here to check it out.</a></p>
    <span class="dismiss" @click="dismissed = true">
      ✕
    </span>
  </div>
</template>

<script>
const semver = require("semver");
const { updatesAreExternal } = require("@/js/buildFlags.js")

const tagToSemver = (tag_name) => tag_name.replace(/^[Vv]/, '').replace(/-\w*$/, '')

export default {
  name: 'updater',
  props: [],
  data: function() {
    return {
      ghOwner: 'giovanh',
      ghRepo: 'unofficial-homestuck-collection',
      ghReleasesRaw: undefined,
      dismissed: false
    }
  },
  computed: {
    ghReleases(){
      // Visible gh releases.
      // Excludes prereleases unless app is in dev mode.
      if (!this.ghReleasesRaw) return undefined
      if (this.ghReleasesRaw.message) {
        this.$logger.warn(this.ghReleasesRaw)
        return undefined
      }

      let releases = this.ghReleasesRaw
      if (!this.$localData.settings.devMode)
        releases = releases.filter(r => !r.prerelease)

      return releases.length ? releases : undefined
    },
    appVersionCurrent(){
      return this.$data.$appVersion
    },
    appLatestRelease(){
      if (!this.ghReleases) return undefined
      return this.ghReleases[0]
    },
    appLatestReleaseSemver(){
      if (!this.ghReleases) return undefined
      return tagToSemver(this.appLatestRelease.tag_name)
    },
    appHasUpdate(){
      if (!this.ghReleases || !semver.valid(this.appLatestReleaseSemver)) return undefined
      return semver.gt(this.appLatestReleaseSemver, this.appVersionCurrent)
    },
    assetVersionCurrent(){
      return this.$archive.version
      // Note: this is not this.$expectedAssetVersion
    }
  },
  methods: {
    async doUpdateCheck(){
      try {
        const response = await fetch(`https://api.github.com/repos/${this.ghOwner}/${this.ghRepo}/releases`)
        if (!response.ok) throw Error(`github returned ${response.status}`)
        this.ghReleasesRaw = await response.json()
        this.$localData.settings.lastCheckedUpdate = new Date().toISOString()
      } catch (e) {
        // Probably just offline, pass
        this.$logger.info("Update check failed, will retry next launch", e)
      }
    }
  },
  watch: {
  },
  mounted(){
    if (this.$localData.settings.allowSysUpdateNotifs && !updatesAreExternal) {
      const now = new Date()
      const last_checked = new Date(this.$localData.settings.lastCheckedUpdate)
      const check_interval_days = 1
      const check_interval = (check_interval_days * 24 * 60 * 60 * 1000) 
      if (last_checked == "Invalid Date" || now - last_checked > check_interval) {
        this.doUpdateCheck()
      } else {
        this.$logger.info("Skipping update check, already checked", last_checked)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
 .banner {
    position: absolute;
    width: 480px;
    bottom: 20px;
    left: 0;
    right: 16px;
    margin: 0 auto;
    padding: 4px;

    z-index: 5;

    border: 2px solid yellow;
    box-shadow: 0 0 0 4px #ff9000;

    background: black;
    color: white;

    text-align: center;
    vertical-align: middle;

    .dismiss {
      position: absolute;
      cursor: pointer;
      top: 3px;
      right: 8px;
      font-size: 16px;

      // color: #696969;
    }
    p {
      font-size: 22px;
    }
    a {
      color: white; 
      text-decoration: none; 
    }
    a, .dismiss {
      &:hover {text-decoration: underline;}
    }
 }
</style>
