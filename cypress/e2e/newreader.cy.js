const START_PAGE = '001920'
const TYPED_PAGE = '2000'

const answerPrompt = (win, accept) => cy.stub(win, 'confirm').returns(accept)

const typePage = (value) => {
  cy.get('.newReaderInput input[type="number"]').clear()
  cy.get('.newReaderInput input[type="number"]').type(value)
}

describe('new reader page change', () => {
  beforeEach(() => {
    cy.newReaderToPage(START_PAGE)
    // Viz numbering, so the input isn't repadded on every keystroke
    cy.window().then(win => { win.vm.$localData.settings.mspaMode = false })
    cy.jumpBoxNav('/settings')
  })

  it('moves the reader when the prompt is accepted', () => {
    cy.window().then(win => answerPrompt(win, true))
    typePage(TYPED_PAGE)
    cy.get('.newReaderInput button').contains('Adjust').click()

    cy.window().its('vm.$newReaderCurrent').should('not.equal', START_PAGE)
  })

  it('leaves the reader alone and restores the box when cancelled', () => {
    cy.window().then(win => answerPrompt(win, false))
    typePage(TYPED_PAGE)
    cy.get('.newReaderInput button').contains('Adjust').click()

    cy.window().its('vm.$newReaderCurrent').should('equal', START_PAGE)
    // The typed value must not be left sitting in the box
    cy.get('.newReaderInput input[type="number"]')
      .should('not.have.value', TYPED_PAGE)
  })

  it('turns new reader mode off and keeps showing the page you were on', () => {
    cy.window().then(win => answerPrompt(win, true))
    cy.contains('button', 'Switch off new reader mode').click()

    cy.window().its('vm.$isNewReader').should('be.false')
    cy.get('.newReaderInput input[type="number"]')
      .should('have.value', '20')
  })
})
