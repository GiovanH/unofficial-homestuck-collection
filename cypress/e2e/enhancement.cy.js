describe("collection enhancement features", () => {
  it("endofhs", () => {
    cy.newReaderToPage('010029')
    cy.window().its('vm.$localData')
      .its(`settings.newReader.current`)
      .should('eq', '010029')

    cy.get('ul.notifWrapper').should('exist')

    cy.window().then((win) => {
      cy.spy(win.vm.$localData.root, 'NEW_READER_CLEAR').as('dataclear')
      cy.spy(win.vm.$root.$children[0].$refs.notifications, 'allowEndOfHomestuck').as('allowend')

      cy.jumpBoxNav(`/mspa/010030`)
        .then(() => {
          cy.get('@allowend').should('have.callCount', 1);
          cy.get('@dataclear').should('have.callCount', 1);

          cy.window().its('vm.$localData')
            .its(`settings.newReader.current`)
            .should('eq', false)

          // cy.pause()

          // cy.jumpBoxNav(`/`)

          cy.get('.pageNavigation a.startOver').should('exist')
          cy.get('.pageNavigation a.startOver').click({force: true})
          cy.pageMustBe(`/mspa/001901`) // wraparound triggers notifs
        })
    });
  })
})
