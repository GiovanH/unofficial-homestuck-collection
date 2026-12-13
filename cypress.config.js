const { defineConfig } = require("cypress")

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:8080',
    chromeWebSecurity: false,
    experimentalStudio: true,
    requestTimeout: 1000, // 5000
    responseTimeout: 2000, // 30000
    testIsolation: false,
    setupNodeEvents(on) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron' && browser.isHeadless)
          launchOptions.args.push('--mute-audio')
        return launchOptions
      })
    }
  }
})
