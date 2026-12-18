const ALIAS_POSITION = {
  mc0001: 1892.5,
  jb2_000000: 135.5,
  pony: 2838.5,
  pony2: 6517.5,
  darkcage: 6273.5,
  darkcage2: 6927.5
}

describe('search', () => {
  before(() => { cy.openAppArchive() })

  it('orders results by page, including pages keyed by name', () => {
    cy.jumpBoxNav('/search')
    cy.get('.search input[type="text"]').clear()
    cy.get('.search input[type="text"]').type('cage{enter}')
    cy.get('.result', {timeout: 20000}).should('have.length.greaterThan', 10)

    cy.get('.result').then($els => {
      const positions = [...$els]
        .map(el => el.querySelector('a')?.getAttribute('href'))
        
        // Footnote hits have no page link
        .filter(href => href && href.startsWith('/mspa/'))
        .map(href => {
          const key = href.replace('/mspa/', '')
          return ALIAS_POSITION[key] ?? Number(key)
        })

      expect(positions).to.include(ALIAS_POSITION.darkcage, 'darkcage is among the results')
      expect(positions).to.deep.equal([...positions].sort((a, b) => a - b))
    })
  })
})
