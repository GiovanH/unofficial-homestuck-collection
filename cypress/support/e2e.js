// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

// Console spy is bugged, see https://github.com/cypress-io/cypress/issues/29616

// beforeEach(() => {
//   cy.window().then((win) => {
//     cy.spy(win.console, 'error').as('consoleError')
//     cy.spy(win.console, 'warn').as('consoleWarn')
//   });
// })

afterEach(function() {
  if (this.currentTest.state === 'failed' && Cypress.config('isInteractive')) {
    Cypress.runner.stop()
  // } else {
  //   cy.window().then((win) => {
  //     cy.get('@consoleError', {timeout: 0})
  //       .should('have.callCount', 0);
  //     cy.get('@consoleWarn').its('args').then(cy.log)
  //   });
  }
});

// Alternatively you can use CommonJS syntax:
// require('./commands')
