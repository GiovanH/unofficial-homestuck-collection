// TODO: Test themes, make screenshots of theme x page permutations

describe('high contrast', () => {
  before(() => {
    cy.openAppArchive()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  const all_themes = [
    'default',
    'dark',
    // 'mspa',
    // 'retro',
    'scratch',
    'sbahj',
    'cascade',
    'trickster',
    'A6A6',
    'collide',
    'tso',
    'pxs',
    // 'mspfa'
  ]

  const diverse_pages = [
    '/mspa/001901', // Text
    '/mspa/009432', // Dialoglogs
    '/mspa/007396', // Authorlog
    '/mspa/007646', // Trickster
    '/mspa/005663' // white on white
  ]

  xit(`highcontrast`, () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'openLogs', true)
      cy.writeSetting(win, 'textOverride', {"fontFamily": "", "bold": false, "fontSize": 0, "lineHeight": 1, "paragraphSpacing": false, "highContrast": false})
      cy.jumpBoxNav('/mspa/007646')
    })
  })

  ;[true, false].forEach(contrast => {
    it(`highcontrast ${contrast}`, () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'openLogs', true)
        cy.writeSetting(win, 'textOverride', {"fontFamily": "", "bold": false, "fontSize": 0, "lineHeight": 1, "paragraphSpacing": false, "highContrast": contrast})
        cy.jumpBoxNav('/')

        all_themes.forEach((theme) => {
          cy.writeSetting(win, 'themeOverride', theme)
          diverse_pages.forEach((page) => {
            cy.jumpBoxNav(page)
            cy.get('.textContent').scrollIntoView()

            cy.screenshotRepr(
              `highcontrast/${theme} ${page.replace(/\//g, '-')} ${contrast}`
            )
          })
        })
      })
    })
  })
})

xdescribe('themes', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  before(() => {
    cy.openAppArchive()
  })

  xdescribe('fonts', () => {

  })

  describe('page-based theme overrides', () => {
    // TODO: Ensure themes change on pages, ensure themes DON'T change if settings are set

    xit("??? Visit doctor", () => {
      cy.jumpBoxNav('/mspa/005663')
      cy.pause()
    })
    xit("??? SNOP", () => {
      cy.jumpBoxNav('/mspa/005982')
      cy.pause()
    })

    xit("??? Homosuck", () => {
      cy.jumpBoxNav('/mspa/008143')
      cy.pause()
    })
  })

  xdescribe("todo", () => {

  })
})
