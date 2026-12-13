// TODO

describe('bandcamp embed', () => {

  before(() => {
    cy.openAppArchive()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  it("on in webapp", () => {
    // cy.window().then((win) => {
      cy.jumpBoxNav('/music/track/showtime-piano-refrain')

      // cy.writeSetting(win, 'showAddressBar', false)

      // cy.get('#tabSection').should('not.exist');
      // cy.get('.navigationButtons').should('not.exist');
      // cy.get('.jumpBoxWrapper .jumpBoxInput').should('not.exist');

      // cy.writeSetting(win, 'showAddressBar', true)

      cy.get('iframe.bandcamp').should('be.visible');
      // cy.get('.navigationButtons').should('be.visible');
      // cy.get('.jumpBoxWrapper .jumpBoxInput').should('be.visible');
    })
  // })
})
