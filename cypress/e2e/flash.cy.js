const selector_command = '.pageNavigation a.nextArrowLink'

const getIframeWindow = (options) => {
  options = options || {}
  const contentwindow = cy
    .get(options.frameSelector || 'iframe.mediaembed')
    .its('0.contentWindow').should('exist')

  return contentwindow
}

const getRuffleCanvas = (options) => {
  options = options || {}
  // Ruffle mutates dom while loading. have to re-query path
  const findCanvas = iframe => {
    const ruffle = iframe.contentDocument && iframe.contentDocument.querySelector('ruffle-object')
    return ruffle && ruffle.shadowRoot && ruffle.shadowRoot.querySelector('canvas')
  }
  return cy
    .get(options.frameSelector || 'iframe.mediaembed')
    .should($iframe => expect(findCanvas($iframe[0]), 'ruffle canvas').to.exist)
    .then($iframe => cy.wrap(findCanvas($iframe[0])))
}

const waitForFlashLoad = () => {
  // return new Cypress.Promise((resolve) => {
  //   getIframeWindow().then((win) => {
  //     cy.waitForConsoleLog(win, 'Loading SWF file').then(() => {
  //       resolve();
  //     })
  //   })
  // })
  getRuffleCanvas().should('exist')
}

const waitForFlashAudio = () => {

  // cy.get('audio')
  //   .and('have.attr', 'href', '/mspa/008949');
  return new Cypress.Promise((resolve) => {
    getIframeWindow().then((flashwin) => {

      // cy.spy(flashwin.console, 'log').as('logspy')
      // cy.get('@logspy', {timeout: 20_000})
      //   .should('have.been.calledWithMatch', log_match)

      cy.waitForConsoleLog(flashwin, 'about:srcdoc#audioStart').then(() => {
        resolve();
      })
    })
  })
}

describe('ruffle fallback', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  before(() => {
    cy.openAppArchive()
  })

  it("Ruffle fallback", () => {
    // webapp always enables ruffle. this isn't particularly useful
    cy.jumpBoxNav('/mspa/005919')
    cy.get('iframe.mediaembed')
      .invoke('attr', 'srcdoc')
      .should('contain', 'ruffle')
    waitForFlashLoad()
  })
})

describe('flash page', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  before(() => {
    cy.openAppArchive()
  })

  // https://www.cypress.io/blog/2020/02/12/working-with-iframes-in-cypress

  describe('basic flash navigation', () => {
    it("Echidna page", () => {
      cy.jumpBoxNav('/mspa/009535')
      cy.pageMustBe('/mspa/009535', 'ECHIDNA')
      cy.get('.goBack').should('have.attr', 'href', '/mspa/009534');

      cy.get(selector_command).click()
      cy.pageMustBe('/mspa/009536', 'PAGE')
    })
  })

  describe('flash navigation', () => {
    it("captures links from click the panels", () => {
      cy.jumpBoxNav('/mspa/005919')
      cy.contains("Go Back").should('exist')

      waitForFlashLoad()
      cy.wait(1 * 1000)

      // Flash nav
      getRuffleCanvas().click(340, 240, { force: true });

      cy.pageMustBe('/mspa/005920')
      cy.contains("Go Back").should('not.exist')
    })
    // xit("??? Scratch panels", () => {
    //   cy.jumpBoxNav('/mspa/005951')
    //   cy.pause()
    // })

    it("opens pony link correctly", () => {
      cy.jumpBoxNav('/mspa/006517') // Link to pony

      waitForFlashAudio()
      // cy.wait(3 * 1000) // preloader
      cy.wait(26 * 1000) // animation
      cy.wait(1 * 1000) // padding

      getRuffleCanvas().click(635, 435, { force: true });

      cy.pageMustBe('/mspa/pony2')
    })

    it("Insert disk 2 automatic/manual navigation", () => {
      cy.jumpBoxNav('/mspa/005643')
      waitForFlashLoad()
      cy.wait(2000)
      cy.wait(13 * 1000)
      getRuffleCanvas().click(230, 430, { force: true });
      cy.pageMustBe('/mspa/005644', 'PAGE')

      cy.jumpBoxNav('/mspa/005643')
      waitForFlashLoad()
      cy.wait(2000)
      cy.wait(35 * 1000)
      cy.pageMustBe('/mspa/005644', 'PAGE')
    })

    it("Credits uses flashnav", () => {
      cy.jumpBoxNav('/mspa/010029')

      // No commands
      cy.get(selector_command).should('have.lengthOf', 0)

      cy.pause()
    })
  })

  describe('fullscreen', () => {
    it("traverses DOTA", () => {
      cy.jumpBoxNav('/mspa/006713')
      cy.get(selector_command).click();
      cy.pageMustBe('/mspa/006714', 'PAGE')
      cy.get(selector_command).click();

      // Weirdly, dota doesn't have a page component
      cy.get('.pageBody').should('have.class', 'dota');
      cy.get('.mediaembed').should('have.attr', 'seamless');

      waitForFlashLoad()

      const canvas = getRuffleCanvas()

      cy.wait(2 * 1000) // preloader

      for (const horse_delay of [26, 25, 27, 5, 4, 4]) {
        cy.wait(horse_delay * 1000) // animation
        canvas.click(480, 590, { force: true });
      }

      cy.wait(12 * 1000) // animation
      canvas.click(480, 300, { force: true });
      cy.pageMustBe('/mspa/006716', 'PAGE')
    })

    it("shes8ack full page flash", () => {
      cy.jumpBoxNav('/mspa/009304')
      cy.get('.pageBody').should('have.attr', 'data-component', 'PAGE');

      cy.get(selector_command).click()
      cy.get('.pageBody').should('have.class', 'shes8ack');
      cy.get('.mediaembed').should('have.attr', 'seamless');

      waitForFlashLoad()
      const canvas = getRuffleCanvas()

      cy.wait(4 * 1000) // preloader

      for (const dog_delay of [7, 7, 8, 7, 6, 5, 13, 14, 8]) {
        cy.wait(dog_delay * 1000) // animation
        canvas.click(480, 620, { force: true });
      }

      cy.wait(13 * 1000) // animation
      canvas.click(480, 300, { force: true });
      cy.pageMustBe('/mspa/009306', 'PAGE')
    })

    // xit("??? Banging", () => {
    //   cy.jumpBoxNav('/mspa/007395')
    //   cy.pause()
    // })
    it("??? Banging 2", () => {
      cy.jumpBoxNav('/mspa/007680')
      cy.pageMustBe('/mspa/007680', 'FULLSCREENFLASH')

      cy.wait(2 * 1000) // Preloader
      cy.wait(2 * 1000) // First strike
      getRuffleCanvas().click(248, 1004, { force: true })

      cy.pageMustBe('/mspa/007681', 'PAGE')
    })
  })

  xdescribe('not really interesting', () => {
    xit("??? Engage trickster mode", () => {
      cy.jumpBoxNav('/mspa/007611')
      cy.pause()
    })
    xit("??? Descend", () => {
      cy.jumpBoxNav('/mspa/003840')
      cy.pause()
    })

    xit("??? Game Over", () => {
      cy.jumpBoxNav('/mspa/008801')
      cy.pageMustBe('/mspa/008801', 'FULLSCREENFLASH')

      // waitForFlashAudio()

      // const canvas = getRuffleCanvas()

      cy.pause()
    })
  })

  describe('openbound', () => {
    xit("??? Openbound 1", () => {
      cy.jumpBoxNav('/mspa/007163')
      cy.pause()
    })
    xit("??? Openbound 2", () => {
      cy.jumpBoxNav('/mspa/007208')
      cy.pause()
    })
  })

  xit("??? Cascade", () => {
    cy.jumpBoxNav('/mspa/006009')
    cy.pause()
  })
  xit("??? Web 3.0 flash", () => {
    cy.jumpBoxNav('/mspa/008282')
    cy.pause()
  })

  xit("??? Collide", () => {
    cy.jumpBoxNav('/mspa/009987')
    cy.pause()
  })

})