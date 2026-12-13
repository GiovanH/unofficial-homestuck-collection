// TODO: controversial content variations

describe('controversial content toggles', () => {
  before(() => {
    cy.openAppArchive()
  })


  describe("cursedHistory", () => {
    it("cursedHistory hidden when unset", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'cursedHistory', false)
        cy.jumpBoxNav('/skaianet')

        cy.contains('The following assets have been acquired by Skaianet Systems Incorporated.')
          .should('have.attr', 'href', '/settings/controversial');

        cy.get('[href="/skaianet/cursed_history"]').should('not.exist');

        cy.jumpBoxNav('/skaianet/cursed_history')
        cy.pageMustBeComponent('ERROR404')
      })
    })

    it("cursedHistory shown when enabled", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'cursedHistory', true)
        cy.jumpBoxNav('/skaianet')

        cy.contains('The following assets have been acquired by Skaianet Systems Incorporated.')
          .should('have.attr', 'href', '/skaianet/cursed_history');

        cy.contains('The following assets have been acquired by Skaianet Systems Incorporated.')
          .click()
        cy.pageMustBe('/skaianet/cursed_history', 'SKAIANET')

        cy.contains('HIC\'s race has been wiped out by a psychic shockwave, leaving her with no empire left to rule.', { timeout: 20_000 })
          .should('exist')

        // cy.get('.logButton').click({ multiple: true });

        cy.get(':nth-child(1) > .logButton').click();

        cy.contains('HIC\'s race has been wiped out by a psychic shockwave, leaving her with no empire left to rule.', { timeout: 20_000 })
          .should('be.visible')

      })
    })
  })

  describe("bolin", () => {
    after(() => {
      // cleanup flash audio
      cy.jumpBoxNav('/')
    })

    it("no bolin, yes hqAudio", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'hqAudio', true)
        cy.writeSetting(win, 'bolin', false)
        cy.jumpBoxNav('/mspa/002544')
        // cy.waitForConsoleLog(win, 'Adding track /storyfiles/hs2/00644/00644.mp3')

        cy.get('.marquee')
          .should('not.have.text', 'Skaian Dreams Remix - Bill Bolin');
        cy.get('iframe.mediaembed.panel')
          .invoke('attr', 'srcdoc')
          .should('not.contain', '/hs2/00644/00644_bolin_hqbaked.swf');

        cy.get('.marquee')
          .should('have.text', 'John Sleeps / Skaian Magicant - Toby Fox');
        cy.get('iframe.mediaembed.panel')
          .invoke('attr', 'srcdoc')
          .should('contain', '/hs2/00644/00644_hq.swf');
      })
    })
    it("yes bolin, yes hqAudio", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'hqAudio', true)
        cy.writeSetting(win, 'bolin', true)

        cy.jumpBoxNav('/mspa/002544')
        // TODO: I want to directly check for this
        // cy.waitForConsoleLog(win, 'Adding track /storyfiles/hs2/00644/00644.mp3')

        cy.get('.marquee')
          .should('have.text', 'Skaian Dreams Remix - Bill Bolin');
        cy.get('iframe.mediaembed.panel')
          .invoke('attr', 'srcdoc')
          .should('contain', '/hs2/00644/00644_bolin_hqbaked.swf');

        cy.get('.marquee')
          .should('not.have.text', 'John Sleeps / Skaian Magicant - Toby Fox');
        cy.get('iframe.mediaembed.panel')
          .invoke('attr', 'srcdoc')
          .should('not.contain', '/hs2/00644/00644_hq.swf');
      })
    })

    // LQ audio

    it("no bolin, no hqAudio", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'hqAudio', false)
        cy.writeSetting(win, 'bolin', false)
        cy.jumpBoxNav('/mspa/002544')

        cy.get('.marquee')
          .should('have.text', 'John Sleeps / Skaian Magicant - Toby Fox');
        cy.get('iframe.mediaembed.panel')
          .invoke('attr', 'srcdoc')
          .should('contain', '/hs2/00644/00644.swf');
      })
    })
    it("yes bolin, no hqAudio", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'hqAudio', false)
        cy.writeSetting(win, 'bolin', true)
        cy.jumpBoxNav('/mspa/002544')

        cy.get('.marquee')
          .should('have.text', 'Skaian Dreams Remix - Bill Bolin');
        cy.get('iframe.mediaembed.panel')
          .invoke('attr', 'srcdoc')
          .should('contain', '/hs2/00644/00644_bolin.swf');
      })
    })
  })

  describe("soluslunes", () => {
    after(() => {
      // cleanup flash audio
      cy.jumpBoxNav('/')
    })

    const initSolus = (win, solus, bolin, hq) => {
      cy.writeSetting(win, 'soluslunes', solus)
      cy.writeSetting(win, 'bolin', bolin)
      cy.writeSetting(win, 'hqAudio', hq)
      cy.jumpBoxNav('/mspa/003620')

      if (solus) {
        cy.get('.creditWrapper')
          .contains(`shatterface`).should('exist')
      } else {
        cy.get('.creditWrapper')
          .contains(`shatterface`).should('not.exist')
      }

      if (bolin && !solus) {
        cy.contains(`Beatdown FTFOHCSSRMX - Bill Bolin`)
          .should('exist')
      } else {
        cy.get('.creditWrapper')
          .contains(`Bill Bolin`).should('not.exist')
      }

      if (hq) {
        // if (solus) {
        //   cy.get('iframe.mediaembed.panel')
        //     .invoke('attr', 'srcdoc')
        //     .should('contain', '/hs2/01720/01720_soluslunes.swf');
        // } else if (bolin) {
        //   cy.get('iframe.mediaembed.panel')
        //     .invoke('attr', 'srcdoc')
        //     .should('contain', '/hs2/01720/01720_bolin.swf');
        // } else {
        //   cy.get('iframe.mediaembed.panel')
        //     .invoke('attr', 'srcdoc')
        //     .should('contain', '/hs2/01720/01720.swf');
        // }
        assert.fail('not implemented')
      } else {
        if (solus) {
          cy.get('iframe.mediaembed.panel')
            .invoke('attr', 'srcdoc')
            .should('contain', '/hs2/01720/01720_soluslunes.swf');
        } else if (bolin) {
          cy.get('iframe.mediaembed.panel')
            .invoke('attr', 'srcdoc')
            .should('contain', '/hs2/01720/01720_bolin.swf');
        } else {
          cy.get('iframe.mediaembed.panel')
            .invoke('attr', 'srcdoc')
            .should('contain', '/hs2/01720/01720.swf');
        }
      }
    }

    it("no soluslunes, no bolin, no hqAudio", () => {
      cy.window().then((win) => {
        initSolus(win, false, false, false)
      })
    })
    it("yes soluslunes, no bolin, no hqAudio", () => {
      cy.window().then((win) => {
        initSolus(win, true, false, false)
      })
    })
    it("no soluslunes, yes bolin, no hqAudio", () => {
      cy.window().then((win) => {
        initSolus(win, false, true, false)
      })
    })
    it("yes soluslunes, yes bolin, no hqAudio", () => {
      cy.window().then((win) => {
        initSolus(win, true, true, false)
      })
    })

    // it("no soluslunes, no bolin, yes hqAudio", () => {
    //   cy.window().then((win) => {
    //     initSolus(win, false, false, true)
    //   })
    // })
    // it("yes soluslunes, no bolin, yes hqAudio", () => {
    //   cy.window().then((win) => {
    //     initSolus(win, true, false, true)
    //   })
    // })
    // it("no soluslunes, yes bolin, yes hqAudio", () => {
    //   cy.window().then((win) => {
    //     initSolus(win, false, true, true)
    //   })
    // })
    // it("yes soluslunes, yes bolin, yes hqAudio", () => {
    //   cy.window().then((win) => {
    //     initSolus(win, true, true, true)
    //   })
    // })
  })

  describe("peachy", () => {
    it("no unpeachy shows peachy", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'unpeachy', false)
        cy.jumpBoxNav('/mspa/007623')
        cy.get('.logButton').click();

        cy.get('img.mediaembed.panel').srcEndsWith('/storyfiles/hs2/05720_1.gif');
        cy.get('img[src$="/hs2/scraps/fruitone.gif"]').should('exist')
        cy.get('img[src$="/hs2/scraps/PEACHY.gif"]').should('exist')
        cy.get('img[src$="/storyfiles/hs2/05720_2.gif"]').should('not.exist')
        cy.get('img[src$="/hs2/scraps/CAUCASIAN.gif"]').should('not.exist')
      })
    })
    it("unpeachy shows caucasian", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'unpeachy', true)
        cy.jumpBoxNav('/mspa/007623')
        cy.get('.logButton').click();

        cy.get('img.mediaembed.panel').srcEndsWith('/storyfiles/hs2/05720_1.gif');
        cy.get('img[src$="/hs2/scraps/fruitone.gif"]').should('not.exist')
        cy.get('img[src$="/hs2/scraps/PEACHY.gif"]').should('not.exist')
        cy.get('img[src$="/storyfiles/hs2/05720_2.gif"]').should('exist')
        cy.get('img[src$="/hs2/scraps/CAUCASIAN.gif"]').should('exist')
      })
    })
  })

  describe("pxsTavros", () => {
    it("unset shows text", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'pxsTavros', false)

        cy.jumpBoxNav('/pxs/summerteen-romance/31')
        cy.get('.mediaContent a > img.mediaembed[src]')
          .srcEndsWith('/52-summerteen-romance/31.png')
      })
    })

    it("set shows banana", () => {
      cy.window().then((win) => {
        cy.writeSetting(win, 'pxsTavros', true)

        cy.jumpBoxNav('/pxs/summerteen-romance/31')
        cy.get('.mediaContent a > img.mediaembed[src]')
          // .srcEndsWith('/52-summerteen-romance/31_old.png')
          .should('have.attr', 'src')
          .should(src => {
            expect(src.endsWith('/52-summerteen-romance/31_old.png')).to.be.true;
          })
          .then(src => cy.expectValidAsset(src))
      })
    })
  })
})

describe('new reader "enable controversial content" toggle', () => {
  before(() => {
    cy.openAppDefault()
  })

  // #663: notitty censors, so "enable controversial content" must not turn it on
  // #655: the toggle has to reach saved settings, which the imods read
  it("restores content and saves it", () => {
    // Still a new reader, but far enough along to see a Bolin flash
    cy.window().invoke('vm.$localData.root.NEW_READER_SET', '002600', '002601')
    cy.jumpBoxNav('/settings')
    cy.get('input[name=enableControversial]').click() // confirm() is auto-accepted
    cy.get('input[name=enableControversial]')
      .should('be.checked')
      .and('not.have.prop', 'indeterminate', true)

    cy.settingShouldEq('bolin', true)
    cy.settingShouldEq('notitty', undefined)
    // The archive reloads with the imods on after debounce
    cy.jumpBoxNav('/mspa/002544')
    cy.get('iframe.mediaembed.panel', {timeout: 15000})
      .invoke({timeout: 15000}, 'attr', 'srcdoc')
      .should('contain', '/hs2/00644/00644_bolin')
  })
})
