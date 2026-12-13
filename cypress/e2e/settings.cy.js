// TODO: Exercise setting variations beyond saving and storage

// describe('settings', () => {
//   before(() => {
//     cy.openAppArchive()
//   })

//   it("updates newreader from settings page", () => {
//     cy.jumpBoxNav('/settings')
//   })

// })

describe('application settings', () => {

  before(() => {
    cy.openAppDefault()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  xit("shows/hides address bar", () => {
    cy.window().then((win) => {
      cy.jumpBoxNav('/settings')

      cy.writeSetting(win, 'showAddressBar', false)

      cy.get('#tabSection').should('not.exist');
      cy.get('.navigationButtons').should('not.exist');
      cy.get('.jumpBoxWrapper .jumpBoxInput').should('not.exist');

      cy.writeSetting(win, 'showAddressBar', true)

      cy.get('#tabSection').should('be.visible');
      cy.get('.navigationButtons').should('be.visible');
      cy.get('.jumpBoxWrapper .jumpBoxInput').should('be.visible');
    })
  })

  xit("Auto-switch to new tabs", () => {
    cy.window().then((win) => {
      cy.jumpBoxNav('/settings')
      cy.writeSetting(win, 'useTabbedBrowsing', true)
      cy.writeSetting(win, 'switchToNewTabs', false)

      cy.get('.nav1 > li > a').click({ctrlKey: true});
      cy.get('.activeTabShell').should('have.text', 'Settings✕');

      cy.jumpBoxNav('/settings')
      cy.writeSetting(win, 'switchToNewTabs', true)

      cy.get('.nav1 > li > a').click({ctrlKey: true});
      cy.get('.activeTabShell').should('have.text', 'The Unofficial Homestuck Collection✕');

      // assert.fail('not implemented')
    })
  })

  it("Always display scroll bar", () => {
    cy.window().then((win) => {
      // cy.jumpBoxNav('/settings')
      cy.writeSetting(win, 'forceScrollBar', false)

      const scrollbar_width = 17

      cy.jumpBoxNav('/decode')
      cy.get('.pageBody')
        .its(0)
        .its(`clientWidth`)
        .should('eq', 1000)

      cy.jumpBoxNav('/credits')
      cy.get('.pageBody')
        .its(0)
        .its(`clientWidth`)
        .should('eq', 1000 - scrollbar_width)

      cy.writeSetting(win, 'forceScrollBar', true)
      cy.jumpBoxNav('/decode')
      cy.get('.pageBody')
        .its(0)
        .its(`clientWidth`)
        .should('eq', 1000 - scrollbar_width)

      cy.jumpBoxNav('/credits')
      cy.get('.pageBody')
        .its(0)
        .its(`clientWidth`)
        .should('eq', 1000 - scrollbar_width)
    })
  })
})

xdescribe('text styling', () => {

  before(() => {
    cy.openAppArchive()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  xit("", () => {
    cy.window().then((win) => {
      cy.jumpBoxNav('/settings')
      cy.get('.settings.enhancements').scrollIntoView()

      // cy.writeSetting(win, 'cursedHistory', false)
      // cy.screenshotRepr()
    })
  })
})

xdescribe('enhancements', () => {

  before(() => {
    cy.openAppArchive()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  it("credits", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'credits', false)
      cy.jumpBoxNav('/mspa/003840')

      cy.get('.marquee').should('not.exist');
      cy.get('.creditWrapper').should('not.exist');

      cy.writeSetting(win, 'credits', true)
      cy.jumpBoxNav('/mspa/003840')

      cy.get('.marquee').should('be.visible');
      cy.get('.creditWrapper').should('be.visible');
      cy.get('.marquee').should('have.text', 'Descend - Toby Fox');

    })
  })

  it("credits", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'credits', false)
      cy.jumpBoxNav('/mspa/003840')

      cy.get('.marquee').should('not.exist');
      cy.get('.creditWrapper').should('not.exist');

      cy.writeSetting(win, 'credits', true)
      cy.jumpBoxNav('/mspa/003840')

      cy.get('.marquee').should('be.visible');
      cy.get('.creditWrapper').should('be.visible');
      cy.get('.marquee').should('have.text', 'Descend - Toby Fox');

    })
  })

  it("openLogs", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'openLogs', false)
      cy.jumpBoxNav('/mspa/003503') // Pesterlogs
      cy.get('.logButton').should('have.text', ' Show pesterlog ');
      cy.get('.logContent').should('not.be.visible');

      cy.jumpBoxNav('/mspa/009165')
      cy.get('.logButton').should('have.text', ' Show dialoglog ');
      cy.get('.logContent').should('not.be.visible');


      cy.writeSetting(win, 'openLogs', true)
      cy.jumpBoxNav('/')
      cy.jumpBoxNav('/mspa/003503') // Pesterlogs
      cy.get('.logButton').should('have.text', ' Hide pesterlog ');
      cy.get('.logContent').should('be.visible');

      cy.jumpBoxNav('/mspa/009165')
      cy.get('.logButton').should('have.text', ' Hide dialoglog ');
      cy.get('.logContent').should('be.visible');

    })
  })

  it("arrownav", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'arrowNav', true)

      cy.jumpBoxNav('/mspa/007687')
      cy.pageMustBe('/mspa/007687', 'PAGE')
      cy.get('.pageFrame').type('{leftArrow}')
      cy.pageMustBe('/mspa/007686', 'PAGE')

      cy.jumpBoxNav('/mspa/007687')
      cy.pageMustBe('/mspa/007687', 'PAGE')
      cy.get('.pageFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/007688', 'X2COMBO')

      cy.jumpBoxNav('/mspa/007688')
      cy.pageMustBe('/mspa/007688', 'X2COMBO')
      cy.get('.pageFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/007688', 'X2COMBO')

      // Cypress doesn't emulate scrolling with arrows yet
      // cy.get('.pageFrame').type('{rightArrow}'.repeat(17))
      cy.get('.tabFrame').scrollTo('right')
      cy.get('.tabFrame').scrollTo('2000px')
      cy.get('.pageFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/007690', 'X2COMBO')

      cy.writeSetting(win, 'arrowNav', false)

      cy.jumpBoxNav('/mspa/007687')
      cy.pageMustBe('/mspa/007687', 'PAGE')
      cy.get('.pageFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/007687', 'PAGE')

    })
  })
})

xdescribe('themes', () => {

  before(() => {
    cy.openAppDefault()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  it("never style UI", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'cursedHistory', false)
      cy.screenshotRepr()
    })
  })
  it("dark mode", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'cursedHistory', false)
      cy.screenshotRepr()
    })
  })
})

describe('system settings', () => {

  before(() => {
    cy.openAppDefault()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  it("Reduce Motion", () => {
    cy.window().then((win) => {
      cy.writeSetting(win, 'reducedMotion', false)
      cy.jumpBoxNav('/mspa/001901')
      cy.get('img.mediaembed[src$="/00001.gif"]').should('exist')

      cy.writeSetting(win, 'reducedMotion', true)
      cy.get('img[src^="data:image/png"]', {timeout: 15000}).should('exist')
      cy.get('img.mediaembed[src$="/00001.gif"]').should('not.exist')

      cy.writeSetting(win, 'reducedMotion', false)
    })
  })

  it("Enhanced flash effects", () => {
    // TODO: really test these effects, not just the comment
    cy.newReaderToPage('001931') // First flash page
    cy.window().then((win) => {
      for (const value of [true, false]) {
        cy.writeSetting(win, 'jsFlashes', value)
        cy.get('iframe.mediaembed')
          .invoke('attr', 'srcdoc')
          .should('contain', `// JS Enhancements: ${value}`)
      }
      cy.writeSetting(win, 'jsFlashes', true)
    })
  })
})

xdescribe('settings (new reader specific)', () => {

  before(() => {
    cy.openAppDefault()
  })
  after(() => {
    cy.then(Cypress.session.clearAllSavedSessions)
  })

  it("masked button enables all controversial content", () => {
    cy.jumpBoxNav('/settings')

    cy.settingShouldEq('bolin', false)
    cy.settingShouldEq('soluslunes', false)
    cy.settingShouldEq('unpeachy', false)
    cy.settingShouldEq('pxsTavros', false)
    cy.settingShouldEq('cursedHistory', false)

    cy.get('input[name="enableControversial"]').should('not.be.checked')
    cy.get('input[name="enableControversial"]').click()

    cy.settingShouldEq('bolin', true)
    cy.settingShouldEq('soluslunes', true)
    cy.settingShouldEq('unpeachy', true)
    cy.settingShouldEq('pxsTavros', true)
    cy.settingShouldEq('cursedHistory', true)
  })
})