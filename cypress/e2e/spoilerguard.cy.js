describe('spoiler guard', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  });

  before(() => {
    cy.setupDefault()
  })

  // it("archive reader test", () => {
  //   cy.setupArchive()
  //   cy.pause()
  // })

  it("blocks new users from navigating to a future page", () => {
    cy.openAppDefault()
    cy.get('.hsCard > .cardEntry > .description > .links > .left > a').click();

    // Page 1
    cy.get('a.nextArrowLink').contains('Enter name.')
    cy.get('.pageBody').should('have.attr', 'data-component', 'PAGE');
    cy.get('.pageBody').should('have.attr', 'data-pageid', '6/001901');
    cy.get('.nextArrowLink').click();

    // Page 2
    cy.get('a.nextArrowLink').contains('Try again.')
    cy.get('.pageBody').should('have.attr', 'data-component', 'PAGE');
    cy.get('.pageBody').should('have.attr', 'data-pageid', '6/001902');

    // Jump to 4 past 3 fails
    cy.jumpBoxNav('/mspa/001904')
    cy.get('.pageBody').should('have.attr', 'data-component', 'SPOILER');
    cy.pause()
  })

  it("masks password navigation for new users", () => {
    cy.openAppDefault()
    // Arrow nav skips hidden password page link
    cy.window()
      .invoke('vm.$updateNewReader', '008948', true)
    cy.jumpBoxNav('/mspa/008948') // Page with ???

    cy.get('.tabFrame').type('{rightArrow}') // Pick non-redirect
    cy.document().its('location.pathname').should('eq', '/mspa/008949')

    cy.get('.tabFrame').type('{leftArrow}') // Back to ???
    cy.document().its('location.pathname').should('eq', '/mspa/008948')
  })
})
