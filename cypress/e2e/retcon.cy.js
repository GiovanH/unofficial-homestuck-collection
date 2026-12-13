// TODO: implement checks!

describe('retcon', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  before(() => {
    cy.openAppArchive()
  })

  xit("??? Advanced bass solo (retcon)", () => {
    cy.jumpBoxNav('/mspa/002926')
    assert.fail('not implemented')
  })

  xit("??? Retconair", () => {
    cy.jumpBoxNav('/mspa/007178')
    assert.fail('not implemented')
  })

  xit("??? Caucasian", () => {
    cy.jumpBoxNav('/mspa/007623')
    assert.fail('not implemented')
  })

})