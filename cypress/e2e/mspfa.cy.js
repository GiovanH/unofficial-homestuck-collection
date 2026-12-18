const STORY_ID = 'cypress_fixture'
const STORY = {
  i: 999999,
  n: 'Cypress Fixture',
  a: 'cypress',
  h: 2,
  r: 'A three page story',
  t: [],
  o: '',
  y: '',
  whole_css: '',
  editors: [],
  p: [
    {i: 1, c: 'Begin.', b: 'page one', n: [2], d: 0},
    {i: 2, c: 'Keep going.', b: 'page two', n: [3], d: 0},
    {i: 3, c: 'The end.', b: 'page three', n: [], d: 0}
  ]
}

describe('mspfa', () => {
  before(() => {
    cy.openAppArchive()
    cy.window({timeout: 60000}).its('vm.archive').should('exist')
    cy.window().then(win => {
      if (!win.vm.archive.mspfa) win.Vue.set(win.vm.archive, 'mspfa', {})
      win.Vue.set(win.vm.archive.mspfa, STORY_ID, STORY)
    })
  })

  it('links from the second-to-last page to the last', () => {
    cy.jumpBoxNav(`/mspfa/${STORY_ID}/2`)
    cy.get(`#links a[href="/mspfa/${STORY_ID}/3"]`).should('exist')
  })

  it('shows the last page without a next link', () => {
    cy.jumpBoxNav(`/mspfa/${STORY_ID}/3`)
    cy.contains('page three').should('exist')
    cy.get('#links a').should('not.exist')
  })
})
