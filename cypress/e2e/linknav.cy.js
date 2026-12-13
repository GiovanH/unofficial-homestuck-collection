// TODO: Link navigation, literal clicking
const focusableWindowStub = {focus: () => undefined}

describe('asset links open appropriately', () => {
  before(() => {
    cy.openAppArchive()
  })

  it(`tries to open cheerfulbear externally`, () => {
    cy.window().then((win) => {
      cy.stub(win, 'open').returns(focusableWindowStub)

      expect(win.open).to.not.be.called

      cy.jumpBoxNav('/')
      cy.get('.cheerfulbear > .description > h2 > a').click()
        .then(() => {
          expect(win.open).to.be.called
        });
    })
  })

  it(`opens wallpaper in modal, not externally`, () => {
    cy.window().then((win) => {
      cy.stub(win, 'open').returns(focusableWindowStub)

      expect(win.open).to.not.be.called

      cy.jumpBoxNav('/desktops')
      cy.get('[href="assets://desktops/PS_office_desktop.jpg"]').click()
        .then(() => {
          expect(win.open).to.not.be.called
          cy.get('.modalLinks span > a').should('have.attr', 'href', Cypress.config('baseUrl') + '/assets/desktops/PS_office_desktop.jpg');
        });
    })
  })

  it(`opens html in modal frame`, () => {
    // TODO
  })
})

describe('page link navigation', () => {
  afterEach(function() {
    if (this.currentTest.state === 'failed') {
      Cypress.runner.stop()
    }
  })

  before(() => {
    cy.openAppArchive()
  })

  it("opens app links internally", () => {
    cy.get('.nav1 > li > a').click();
    cy.pageMustBe('/', 'HOMEPAGE')

    cy.get('.nav2 > :nth-child(2) > a').click();
    cy.pageMustBe('/help', 'HELP')
  })

  it(`opens external links externally`, () => {
    cy.window().then((win) => {
      cy.stub(win, 'open').returns(focusableWindowStub)

      expect(win.open).to.not.be.called

      cy.jumpBoxNav('/help')
      cy.get('a[href$="/unofficial-homestuck-collection/"]')
        .click()
        .then(() => {
          expect(win.open).to.be.called
        });
    })
  })
})
