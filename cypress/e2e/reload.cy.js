// TODO: Test hotreload of mods, settings, bolin, hqaudio

describe('reload', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  xit("todo", () => {

  })

  before(() => {
    cy.setupArchive()
  })
})
