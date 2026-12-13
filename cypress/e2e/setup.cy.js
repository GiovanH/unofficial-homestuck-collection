describe('pageload', () => {
  it("New visits should load VM", () => {
    Cypress.session.clearAllSavedSessions()
    cy.switchSession("firstguest", () => {})
    cy.visit('/')
    cy.window()
      .its('vm')
      .should('exist')
  })

  it("Default visits should load VM", () => {
    cy.openAppDefault()
    cy.window()
      .its('vm')
      .should('exist')
  })

  it("Archive visits should load VM", () => {
    cy.openAppArchive()
    cy.window()
      .its('vm')
      .should('exist')
  })
})

describe('guest', () => {
  before(() => {
    cy.switchSession("guest", () => {})
  })

  it("New user should be shown setup page at /", () => {
    cy.visit('/')
    cy.get('.wizardSidebar')
  })

  it("New user should be able to see directly-navigated page without setup", () => {
    cy.visit('/mspa/001901')
    cy.get('a.nextArrowLink').contains('Enter name.')
  })

  // Test doesn't work :(
  // it("Guest user should not see split-second spoiler boot", () => {
  //   // Navigate without waiting
  //   cy.window().then((win) => {
  //     win.location.href = 'http://localhost:8080/mspa/005407'
  //     // cy.get('.pageContent').then(($el) => {
  //       cy.contains("What are you doing here?", {timeout: 0}).should('not.exist')
  //       cy.contains("You have not read far enough to see this! Come back later.", {timeout: 0}).should('not.exist')

  //       // if ($body.text().includes('some string')) {
  //       //   // yup found it
  //       //   cy.get(...).should(...)
  //       // } else {
  //       //   // nope not here
  //       //   cy.get(...).should(...)
  //       // }
  //     })
  //   // })
  // })

  it("New user is shown banner", () => {
    cy.visit('/mspa/001901')
    cy.get('.banner ')
  })
})

describe('setup', () => {
  it("New user setup should complete and store settings", () => {
    Cypress.session.clearAllSavedSessions()

    cy.setupDefault()
    cy.window()
      .its('localStorage.assetDir')
      .should('equal', '"web"')
  })

  it("Visits should remember users", () => {
    cy.openAppDefault()
    cy.window()
      .its('localStorage.assetDir')
      .should('equal', '"web"')
  })
})
