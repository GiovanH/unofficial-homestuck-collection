// TODO: Test webapp-specific hacks

describe('webapp', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  before(() => {
    cy.openAppArchive()
  })

  it("sets special defaults", () => {
    cy.window().its('localstore')
      .then(localStore => {
        expect(localStore.get('settings.showAddressBar')).to.eq(false)
        expect(localStore.get('settings.ruffleFallback')).to.eq(true)
      })
  })

  it("still lets users change default settings", () => {
    cy.jumpBoxNav('/settings')

    cy.get('.newReaderControls input').should('have.value', '001901');
    cy.get('#tabBar').should('not.exist');

    cy.get('.settings.application input[name="showAddressBar"]').check();
    cy.get('#tabBar').should('exist');

    cy.get('#mspaMode').uncheck();
    cy.get('.newReaderControls input').should('have.value', '1');

    // Cleanup
    cy.contains('HOMESTUCK COLLECTION').click()

    cy.window().its('localstore').invoke('set', 'settings.showAddressBar', false)
    cy.window().its('localstore').invoke('get', 'settings.showAddressBar').should('eq', false)

    cy.window().its('localstore').invoke('set', 'settings.ruffleFallback', true)
    cy.window().its('localstore').invoke('get', 'settings.ruffleFallback').should('eq', true)
  })

  it("shows the error when a page's code fails to load", () => {
    // force an error on requiring the page
    cy.get('.tabFrame').its('0.__vue__.$options.components').then(components => {
      components.TESTS = () => Promise.reject(new Error("Loading chunk failed"))
    })
    cy.window().its('vm.$localData.root').invoke('TABS_PUSH_URL', '/tests')
    cy.get('pre.stack', {timeout: 10000}).should('contain', 'Loading chunk failed')
  })
})
