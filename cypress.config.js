const { defineConfig } = require("cypress")

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:8080',
    chromeWebSecurity: false,
    experimentalStudio: true,
    requestTimeout: 1000, // 5000
    responseTimeout: 2000, // 30000
    testIsolation: false
  }
})
