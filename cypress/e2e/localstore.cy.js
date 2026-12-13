// TODO: Test localstorage, VM-to-persistant-to-VM data sync
describe('storage', () => {
  before(() => {
    cy.openAppDefault()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  const settingShouldDeepEq = (key, value) => {
    cy.window().its('localstore')
      .invoke('get', `settings.${key}`)
      .should('eq', value)

    cy.window().its('vm.$localData')
      .its(`settings.${key}`)
      .should('eq', value)

    cy.window().its('localStorage')
      .its('settings')
      .then(settings_str => {
        cy.wrap(JSON.parse(settings_str))
          .its(key)
          .should('eq', value)
      })
  }

  it("updates newreader from settings page", () => {
    cy.jumpBoxNav('/settings')

    cy.get('input#mspaMode').should('be.checked');
    settingShouldDeepEq('mspaMode', true)

    cy.get('.newReaderControls input[type="number"]')
      .should('have.value', '001901');
    settingShouldDeepEq('newReader.current', '001901')

    cy.get('input#mspaMode').uncheck();

    cy.get('input#mspaMode').should('not.be.checked');
    settingShouldDeepEq('mspaMode', false)

    cy.get('.newReaderControls input[type="number"]')
      .should('have.value', '1');

    // cy.get('.newReaderControls input').clear();
    cy.get('.newReaderControls input[type="number"]')
      .type('{selectall}{del}2', {delay: 2});
    cy.contains("Adjust").click()

    cy.get('.newReaderControls input[type="number"]')
      .should('have.value', '2');
    settingShouldDeepEq('newReader.current', '001902')
  })

  it("updates radio from settings page", () => {
    cy.jumpBoxNav('/settings')

    cy.get('input[id="fast_forward=false"]').should('be.checked');
    settingShouldDeepEq('fastForward', false)

    cy.get('input[id="fast_forward=true"]').check();

    cy.get('input[id="fast_forward=false"]').should('not.be.checked');
    cy.get('input[id="fast_forward=true"]').should('be.checked');
    settingShouldDeepEq('fastForward', true)
  })

  it("persists data", () => {
    for (const val of [true, false]) {
      cy.jumpBoxNav('/settings')
      cy.get(`input[id="fast_forward=${val}"]`).check();
      settingShouldDeepEq('fastForward', val)

      cy.visit('/')
      settingShouldDeepEq('fastForward', val)
    }
  })
})
