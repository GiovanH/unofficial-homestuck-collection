const SWFNAV_PAGE = '006000'
const LOG = '|PESTERLOG|<br />cypress: test the spacebar.'

describe('keyboard navigation', () => {
  before(() => {
    cy.openAppArchive()
    cy.window({timeout: 60000}).its('vm.archive').should('exist')
    cy.window().then(win => {
      expect(win.vm.archive.mspa.story[SWFNAV_PAGE].flag, 'page hides its nav')
        .to.include('SWFNAV')
      win.vm.archive.tweaks.forceKeyboardEnable = true
      win.Vue.set(win.vm.archive.mspa.story[SWFNAV_PAGE], 'content', LOG)
    })
  })

  it('spacebar opens the log on a SWFNAV page when the tweak is on', () => {
    cy.jumpBoxNav(`/mspa/${SWFNAV_PAGE}`)
    cy.get('.textContent .log').should('have.class', 'logHidden')

    cy.get('body').type(' ')
    cy.get('.textContent .log').should('not.have.class', 'logHidden')
  })
})
