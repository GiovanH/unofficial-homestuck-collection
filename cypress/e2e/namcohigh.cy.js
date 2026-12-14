// The Namco High game proxies its localStorage calls to the app with postMessage
const clearMessage = {namcoHigh: true, method: 'clear', params: []}

describe('namco high storage bridge', () => {
  before(() => {
    cy.openAppArchive()
  })

  it("only clears the game's own keys", () => {
    cy.window().then(win => {
      win.localStorage.setItem('datenighto-test', '1')
      win.localStorage.setItem('unrelated-key', '1')
    })
    cy.jumpBoxNav('/namcohigh/play')
    cy.get('iframe.gameFrame').its('0.contentWindow').should('exist')
      // Post from inside the game frame
      .then(frameWin => frameWin.eval(`parent.postMessage(${JSON.stringify(clearMessage)}, '*')`))

    cy.window().its('localStorage').invoke('getItem', 'datenighto-test').should('eq', null)
    cy.window().its('localStorage').invoke('getItem', 'unrelated-key').should('eq', '1')
  })

  it("stops listening after leaving the page", () => {
    cy.window().then(win => win.localStorage.setItem('unrelated-key', '1'))
    cy.jumpBoxNav('/namcohigh')
    cy.jumpBoxNav('/')
    cy.window().then(win => {
      win.postMessage(clearMessage, '*')
      win.postMessage(null, '*') // Shouldn't throw either
    })
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(500) // Messages are delivered async
    cy.window().its('localStorage').invoke('getItem', 'unrelated-key').should('eq', '1')
  })
})
