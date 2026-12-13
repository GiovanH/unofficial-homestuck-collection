const selector_command = '.pageNavigation a.nextArrowLink'
const selector_mediaimg = '.mediaContent .media img'

function queryMatchToHeight(query) {
  const height = query[0].getClientRects()[0].bottom
  cy.expect(height).to.not.equal(undefined)
  return height
}

describe('story page', () => {
  before(() => {
    cy.openAppArchive()
  })

  describe("displays adventures at sizes", () => {
    const size_map = [
      ['homestuck', 650],
      ['ryanquest', 750],
      ['jailbreak', 782],
      ['bard-quest', 650],
      ['problem-sleuth', 650],
      ['mspa/3', 650],
    ]
    for (const [adventure, size] of size_map) {
      it(`displays ${adventure} at ${size}`, () => {
        cy.jumpBoxNav(`/${adventure}`)
        cy.get('.pageFrame').invoke('width').should('eq', 950)
        cy.get('.pageContent').invoke('width').should('eq', size)
        cy.get(selector_mediaimg).invoke('width').should('eq', size)
      })
    }
  })

  describe("supercartridge", () => {
    it("keeps page widths", () => {
      cy.jumpBoxNav('/mspa/008216')

      cy.get('h2.pageTitle').should('not.exist');

      cy.get('.pageFrame').invoke('width').should('eq', 950)
      cy.get('.pageContent').invoke('width').should('eq', 650)
      cy.get(selector_mediaimg).invoke('width').should('eq', 950)
    })

    // it("spaces fake pesterlogs", () => {
    //   cy.jumpBoxNav('/mspa/008336')
    //
    //   cy.pause()
    // })
  })

  describe("externals", () => {
    it("shows exile pages", () => {
      cy.jumpBoxNav('/mspa/002148')

      cy.get('.postlink').should('have.text', 'A WAYWARD VAGABOND records a stuttering step in the sun-bleached dust.');
      cy.get('.postlink').click();

      // cy.get('.pageBody').should('have.attr', 'data-component', 'EXTRASPAGE');
      cy.pageMustBe('/waywardvagabond/recordsastutteringstep/', 'EXTRASPAGE')
    })

    it("opens external media modals, recognize miracles", () => {
      cy.jumpBoxNav('/mspa/004572') // hummingbird
      cy.get('.logButton').click();

      cy.contains('http://tinyurl.com/hullohumminburr')
        .should('have.attr', 'href')
        .should('to.match', /howdoilive.mp4$/)

      // cy.contains('http://tinyurl.com/hullohumminburr').click();
      // cy.get('.logContent').should('be.visible');

      cy.jumpBoxNav('/mspa/004718') // motherfuckinmiracles
      cy.get('.logButton').click();

      cy.contains('http://tinyurl.com/MoThErFuCkInMiRaClEs')
        .should('have.attr', 'href')
        .should('to.match', /archive\/external\/miracles\.mp4$/)

      // cy.contains('http://tinyurl.com/MoThErFuCkInMiRaClEs')
      //   .click();
      // cy.get('.logContent').should('be.visible');
    })

    it("links to sbahj", () => {
      cy.jumpBoxNav('/mspa/005314') // LIFDOFF (SBAHJ link)

      cy.get('.textContent a img').click();

      // cy.get('.pageBody').should('have.attr', 'data-component', 'SBAHJ');
      cy.pageMustBe('/sbahj/25', 'SBAHJ')
    })

    it("tinyurl links to image asset", () => {
      cy.jumpBoxNav('/mspa/006465') // Tinyurl

      cy.get('.logButton').click();
      cy.contains('http://tinyurl.com/dirkisthisyoU')
        .srcEndsWith("/dirkisthisyoU.gif", 'href')

      // Webapp opens in new tab; don't click
      //  .click();
    })

    it("Googl links to image asset", () => {
      cy.jumpBoxNav('/mspa/006870')

      cy.get('.logButton').click();

      cy.contains('http://goo.gl/zJgPI')
        .should("have.attr", "href")
        .then(href => {
          expect(href.endsWith("/smuut25.gif")).to.be.true;
          cy.expectValidAsset(href)
        });
    })
  })

  describe("rich text", () => {
    // I'm actually not sure how this would fail?
    // it("shows inline emotes", () => {
    //   cy.jumpBoxNav('/mspa/003048')

    //   cy.contains('ROXY: ME').then(roxy_match => {
    //     cy.contains('ROSE: ME').then(rose_match => {
    //       // Rose and roxy labels are at the same height
    //       cy.expect(queryMatchToHeight(roxy_match))
    //         .to.equal(queryMatchToHeight(rose_match))

    //       // Vriska is below that
    //       cy.contains("VRISKA: Alright, I've got two takers from the Lalonde camp.")
    //         .then(vriska_match => {
    //           cy.expect(queryMatchToHeight(roxy_match))
    //             .to.be.below(queryMatchToHeight(vriska_match))
    //         });
    //     });
    //   });

    //   cy.pause()
    // })

    it("displays pesterlog collapsables", () => {
      cy.jumpBoxNav('/mspa/003503') // Pesterlogs

      cy.get('.logButton').should('have.text', ' Show pesterlog ');
      cy.get('.log').should('have.class', 'logHidden');
      cy.get('.logContent').should('not.be.visible');

      cy.get('.logButton').click();
      cy.get('.logButton').should('have.text', ' Hide pesterlog ');
      cy.get('.log').should('not.have.class', 'logHidden');
      cy.get('.logContent').should('be.visible');
    })

    it("displays dialoglog collapsables", () => {
      cy.jumpBoxNav('/mspa/009165')

      cy.get('.logButton').should('have.text', ' Show dialoglog ');
      cy.get('.log').should('have.class', 'logHidden');
      cy.get('.logContent').should('not.be.visible');

      cy.get('.logButton').click();
      cy.get('.logButton').should('have.text', ' Hide dialoglog ');
      cy.get('.log').should('not.have.class', 'logHidden');
      cy.get('.logContent').should('be.visible');
    })

    it("Authorlog is not a pesterlog", () => {
      cy.jumpBoxNav('/mspa/007396')

      cy.get('.logButton').should('not.exist');

      cy.get('.authorlog .logContent').should('be.visible');
      cy.contains('Everything is a lot.')
        .should('be.visible');
    })

    it("shows Rose/Roxy double label side by side", () => {
      cy.jumpBoxNav('/mspa/009432')
      cy.get('.logButton').click();

      cy.contains('ROXY: ME').then(roxy_match => {
        cy.contains('ROSE: ME').then(rose_match => {
          // Rose and roxy labels are at the same height
          cy.expect(queryMatchToHeight(roxy_match))
            .to.equal(queryMatchToHeight(rose_match))

          // Vriska is below that
          cy.contains("VRISKA: Alright, I've got two takers from the Lalonde camp.")
            .then(vriska_match => {
              cy.expect(queryMatchToHeight(roxy_match))
                .to.be.below(queryMatchToHeight(vriska_match))
            });
        });
      });
    })

    it("shows Sprite² label and text side by side", () => {
      cy.jumpBoxNav('/mspa/009549')
      cy.get('.logButton').click();

      cy.contains('JASPROSESPRITE^2: ').then(label_match => {
        cy.contains("Gasp. ROXY! She's a treasure.").then(text_match => {
          // Rose and roxy labels are at the same height
          cy.expect(queryMatchToHeight(label_match))
            .to.equal(queryMatchToHeight(text_match))

          // Next line is below that
          cy.contains("This skull! Absolutely exquisite.")
            .then(next_match => {
              cy.expect(queryMatchToHeight(label_match))
                .to.be.below(queryMatchToHeight(next_match))
            });
        });
      });
    })

    it("Inline emote images", () => {
      cy.jumpBoxNav('/mspa/009823')
      cy.get('.logButton').click();

      cy.contains('ARQUIUSPRITE: ').then(label_match => {
        cy.get('img[src$="/arquius_shades.png').then(inlineimg_match => {
          cy.contains("Nepeta?!").then(text_match => {
            // Label and text are at the same height
            cy.expect(queryMatchToHeight(label_match))
              .to.equal(queryMatchToHeight(text_match))

            // Image is aligned to at least the nearest line
            cy.expect(Math.round(queryMatchToHeight(label_match) / 16))
              .to.equal(Math.round(queryMatchToHeight(inlineimg_match) / 16))

            // Next line is below that
            cy.contains("yeah!!!")
              .then(next_match => {
                cy.expect(queryMatchToHeight(text_match))
                  .to.be.below(queryMatchToHeight(next_match))
              });
          });
        });
      });
    })
  })

  describe("early mspa edge cases", () => {
    it("can show one or multiple images", () => {

      cy.jumpBoxNav('/mspa/000111')
      cy.get('img[src$="/mspaintadventure01.GIF"]').should('be.visible');
      cy.get(selector_mediaimg).should('have.lengthOf', 1)

      cy.jumpBoxNav('/mspa/000110')
      cy.get('img[src$="/mspaintadventure23.gif"]').should('be.visible');
      cy.get('img[src$="/mspaintadventure23k.gif"]')
      cy.get(selector_mediaimg).should('have.lengthOf', 11)
    })

    it("can show one or multiple commands", () => {
      cy.jumpBoxNav('/mspa/001901')
      cy.get(selector_command).should('have.lengthOf', 1)

      cy.jumpBoxNav('/mspa/000136')
      cy.get(selector_command).should('have.lengthOf', 3)
    })
  })

  describe("navigation", () => {
    it("arrowkey nav", () => {
      cy.jumpBoxNav('/mspa/005407')

      cy.get('.tabFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/005408')

      cy.get('.tabFrame').type('{leftArrow}')
      cy.pageMustBe('/mspa/005407')
    })

    it("Passwords show expected command list", () => {
      // Hidden for new readers
      cy.window()
        .invoke('vm.$updateNewReader', '008948', true)
      cy.jumpBoxNav('/mspa/008948')

      cy.get(selector_command)
        .should('have.lengthOf', 1)
        .and('have.attr', 'href', '/mspa/008949');

      // Being up to password redirect page does not add password link
      cy.window()
        .invoke('vm.$updateNewReader', '009058', true)
      // "Not advancing to terezi page"

      cy.get(selector_command).should('have.lengthOf', 1)

      // Being up to password target shows link
      cy.window()
        .invoke('vm.$updateNewReader', '009059', true)

      cy.get(selector_command).should('have.lengthOf', 2)

      // Links are in order
      cy.get(':nth-child(1) > p > .nextArrowLink')
        .should('have.attr', 'href', '/mspa/009058')
        .and('have.text', '[???????]')

      cy.get(':nth-child(2) > p > .nextArrowLink')
        .should('have.attr', 'href', '/mspa/008949');

      // Cleanup archive session
      cy.window().invoke('vm.$updateNewReader', '010030', true)
    })

    it("navigates through password pages", () => {
      // Can navigate through password page

      cy.jumpBoxNav('/mspa/009057') // Hint page
      cy.get(selector_mediaimg)
        .should('have.attr', 'src')
        .should(src => {
          expect(src.endsWith('/07154_1.gif')).to.be.true;
        })
        .then(src => cy.expectValidAsset(src))
        // .should()
        // .srcEndsWith('/07154_1.gif') // Hint

      cy.get(selector_command).click() // Leap backwards into story
      cy.pageMustBe('/mspa/008948')

      cy.contains('[???????]').click() // Navigate to redirect page
      cy.pageMustBe('/mspa/009058', 'TZPASSWORD')
      // cy.get('.pageBody').should('have.attr', 'data-component', 'TZPASSWORD');

      cy.get('.passwordForm > .jumpBoxInput').clear('H');
      cy.get('.passwordForm > .jumpBoxInput').type('HOME');
      cy.get('.passwordForm > button').click();

      cy.pageMustBe('/mspa/009059', 'PAGE')
      // cy.get('.pageBody').should('have.attr', 'data-component', 'PAGE');
    })

    it("arrownav skips password page", () => {
      // Arrow nav still skips password page
      // cy.pause()
      cy.jumpBoxNav('/mspa/008948') // Page with ???

      cy.get('.tabFrame').type('{rightArrow}') // Pick non-redirect
      cy.pageMustBe('/mspa/008949', 'PAGE')

      cy.get('.tabFrame').type('{leftArrow}') // Back to page w/ ???
      cy.pageMustBe('/mspa/008948', 'PAGE')
    })

    it("arrownav goes left through password to jump", () => {
      // Arrow nav traverses backward through password page
      // cy.pause()

      // Password target
      cy.jumpBoxNav('/mspa/009059')
      cy.pageMustBeComponent('PAGE')
      cy.get(selector_mediaimg)
        .should('have.attr', 'src')
        .should(src => {
          expect(src.endsWith('/07156.gif')).to.be.true;
        })

      cy.get('.tabFrame').type('{leftArrow}') // Back to password redirect
      cy.pageMustBe('/mspa/009058', 'TZPASSWORD')

      cy.get('.tabFrame').type('{leftArrow}') // Back to ?????? page
      cy.pageMustBe('/mspa/008948', 'PAGE')
    })
  })

  describe.skip("edge adventures", () => {
    it("Blood Spade exists", () => {
      cy.jumpBoxNav('/mspa/mc0001', { expect_redirect: true })
      cy.document().its('location.pathname')
        .should('be.oneOf', ['/mspa/3', '/mspa/mc0001'])
      cy.pageMustBeComponent('PAGE')

      cy.get('h2.pageTitle').contains('??????')
      cy.get(selector_mediaimg).srcEndsWith('/mc/00000.gif')

      cy.jumpBoxNav('/mspa/3', { expect_redirect: true })
      cy.document().its('location.pathname')
        .should('be.oneOf', ['/mspa/3', '/mspa/mc0001'])
      cy.pageMustBeComponent('PAGE')

      // cy.pageMustBe('/mspa/mc0001', 'PAGE')
      // Edge case here: location hasn't updated yet, even though
      // logical location in jumpbar is /mspa/mc0001
      // We don't care, just make sure the page is right:
      cy.get('h2.pageTitle').contains('??????')
      cy.get(selector_mediaimg).srcEndsWith('/mc/00000.gif')
    })

    it("Ryanquest exists", () => {
      cy.jumpBoxNav('/')

      cy.contains('Ryanquest').click()
      cy.document().its('location.pathname')
        .should('be.oneOf', ['/ryanquest', '/ryanquest/000001'])
      cy.pageMustBeComponent('PAGE')

      cy.jumpBoxNav('/ryanquest')
      cy.document().its('location.pathname')
        .should('be.oneOf', ['/ryanquest', '/ryanquest/000001'])
      cy.pageMustBeComponent('PAGE')

      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();
      cy.get('.nextArrowLink').click();

      cy.get(selector_command).should('have.lengthOf', 1)
      cy.get('.nextArrowLink').click();
      cy.get(selector_command).should('have.lengthOf', 0)
      cy.pageMustBe('/ryanquest/000015')
    })
  })

  describe("special page styles", () => {
    // it("shows scratch banners", () => {
    // /mspa/005663
    //   cy.jumpBoxNav('/mspa/005975') // AHtips

    //   cy.get('.bannerDiv .bannerImage')
    //     .should("have.attr", 'title')

    //   cy.jumpBoxNav('/mspa/005976') // LEtips

    //   cy.get('.imgTooltip').should('not.be.visible');

    //   cy.get('.bannerDiv .bannerImage').trigger('mouseover')

    //   cy.get('.imgTooltip').should('be.visible');
    //   cy.get('.imgTooltip').srcEndsWith("/LEtext1.gif")

    //     // .should("have.attr", "src")
    //     // .then(src => {
    //     //   expect(src.endsWith("/LEtext1.gif")).to.be.true;
    //     //   cy.expectValidAsset(src)
    //     // });
    // })

    it("shows image tooltips", () => {
      cy.jumpBoxNav('/mspa/005975') // AHtips

      cy.get('.bannerDiv .bannerImage')
        .should("have.attr", 'title')

      cy.jumpBoxNav('/mspa/005976') // LEtips

      cy.get('.imgTooltip').should('not.be.visible');

      cy.get('.bannerDiv .bannerImage').trigger('mouseover')

      cy.get('.imgTooltip').should('be.visible');
      cy.get('.imgTooltip').srcEndsWith("/LEtext1.gif")

        // .should("have.attr", "src")
        // .then(src => {
        //   expect(src.endsWith("/LEtext1.gif")).to.be.true;
        //   cy.expectValidAsset(src)
        // });
    })

    it("Fireflies show and don't break navigation", () => {
      cy.jumpBoxNav('/mspa/009002')
      cy.screenshotRepr()

      cy.get('.pageBody div.fireflies')
      cy.get('.fbox_2').should('be.visible');

      cy.get('.logButton').click();
      cy.get('.pageNavigation a.nextArrowLink').click()
    })

    it("Fireflies mobile", () => {
      cy.viewport(650, 800)
      cy.jumpBoxNav('/mspa/009002')
      cy.screenshotRepr()

      cy.get('.logButton').click();
      cy.get('.pageNavigation a.nextArrowLink').click()

      cy.viewport(1000, 660)
    })

    it("X2COMBO arrow navigates correctly", () => {
      cy.jumpBoxNav('/mspa/007687')
      cy.pageMustBe('/mspa/007687', 'PAGE')

      cy.get(selector_command).click()
      cy.pageMustBe('/mspa/007688', 'X2COMBO')

      cy.get('.leftPage > .mediaContent > .media > .mediaembed')
        .isWithinViewport();
      cy.get('.rightPage > .mediaContent > .media > .mediaembed')
        .should('be.visible');

      cy.get('.notTiltedArrowLink').click();

      cy.get('.leftPage > .mediaContent > .media > .mediaembed')
        .should('be.visible');
      cy.get('.rightPage > .mediaContent > .media > .mediaembed')
        .isWithinViewport();

      cy.get('.nextArrowLink').click();
      // N.B NOT 007689!
      cy.pageMustBe('/mspa/007690', 'X2COMBO')
    })

    it("X2COMBO navigating to half-pages is equivalent to even pages", () => {
      // "Half-pages" are equivalent
      for (const page_href of ['/mspa/007692', '/mspa/007693']) {
        cy.jumpBoxNav(page_href)
        cy.pageMustBe(undefined, 'X2COMBO')

        cy.get('.leftPage .pageNavigation .meta .vizLink')
          .should('have.attr', 'href', 'https://homestuck.com/story/5792');
        cy.get('.rightPage .pageNavigation .meta .vizLink')
          .should('have.attr', 'href', 'https://homestuck.com/story/5793');
        cy.get('.nextArrowLink').should('have.attr', 'href', '/mspa/007694');
      }
    })

    it("x2Combo's arrow navigates backward to real prev", () => {
      cy.jumpBoxNav('/mspa/007688', 'X2COMBO')
      cy.get('.tabFrame').type('{leftArrow}')
      cy.pageMustBe('/mspa/007687', 'PAGE')
    })

    it("x2Combo's special arrow nav rules apply", () => {
      cy.jumpBoxNav('/mspa/007690', 'X2COMBO')
      cy.get('.tabFrame').type('{leftArrow}')
      cy.pageMustBe('/mspa/007688')

      cy.jumpBoxNav('/mspa/007688')
      cy.get('.tabFrame').scrollTo('1700px', 0)
      cy.get('.tabFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/007690')

      // cy.get('.tabFrame').scrollTo('right') // This can miss the scrollbar
      cy.get('.tabFrame').scrollTo('1700px', 0)
      cy.get('.tabFrame').type('{rightArrow}')
      cy.pageMustBe('/mspa/007692')
    })
    it("shows fullscreen Act 7", () => {
      cy.jumpBoxNav('/mspa/010027')

      cy.pageMustBe('/mspa/010027', 'ENDOFHS')

      cy.get('img.bannerImage.mediaembed').srcEndsWith("/act7_header.gif")

      cy.get('.vid > .mediaembed').should('have.attr', 'width', '1280px');
      cy.get('.vid > .mediaembed').srcEndsWith("/08120.mp4")

      cy.get('.nextArrowLink').should('have.attr', 'href', '/mspa/010028');

      cy.get('.nextArrowLink').click()

      // cy.get('.pageBody').should('have.attr', 'data-component', 'PAGE');
      cy.pageMustBe('/mspa/010028', 'PAGE')
    })
  })

})
