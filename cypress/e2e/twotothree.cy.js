describe('twotothree hacks', () => {
  before(() => {
    cy.openAppArchive()
  })

  it("Hotfixes some formatting headaches", () => {
    cy.jumpBoxNav('/homestuck/2253')
    cy.pause()
  })
})
