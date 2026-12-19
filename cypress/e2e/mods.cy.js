const TOGGLE_TO_IMOD = {
  unpeachy: '_unpeachy',
  pxsTavros: '_pxsTavros',
  notitty: '_notitty',
  jsFlashes: '_replaybound',
  soluslunes: '_soluslunes',
  bolin: '_bolin',
  hqAudio: '_hqAudio'
}

// Writes straight to the store with no archive reload
const withSettings = (win, overrides) => {
  Object.assign(win.vm.$localData.settings, overrides)
  win.vm.$localData.VM._saveLocalStorage()
  return win.Mods.getEnabledMods()
}

describe('getEnabledMods', () => {
  before(() => { cy.openAppArchive() })

  it('includes an imod only while its setting is on', () => {
    cy.window().then(win => {
      for (const [setting, imod] of Object.entries(TOGGLE_TO_IMOD)) {
        expect(withSettings(win, {[setting]: true}), `${setting} on`).to.include(imod)
        expect(withSettings(win, {[setting]: false}), `${setting} off`).to.not.include(imod)
      }
    })
  })

  it('always includes _twoToThree', () => {
    cy.window().then(win => {
      expect(withSettings(win, {})).to.include('_twoToThree')
    })
  })

  // _secret unlocks once the reader is out of new reader mode
  it('includes _secret only when the new reader limit is unset', () => {
    cy.window().then(win => {
      expect(withSettings(win, {newReader: {current: false, limit: false}})).to.include('_secret')
      expect(withSettings(win, {newReader: {current: '001901', limit: '001902'}})).to.not.include('_secret')
    })
  })

  // Settings written before newReader existed, so the key can be missing
  it('survives settings with no newReader at all', () => {
    cy.window().then(win => {
      expect(withSettings(win, {newReader: undefined})).to.include('_secret')
    })
  })

  // #655: reload right after a toggle read un-debounced value
  it('sees a toggle that the debounced save has not written yet', () => {
    cy.window().then(win => {
      expect(withSettings(win, {bolin: false})).to.not.include('_bolin')

      win.vm.$localData.settings.bolin = true // no flush: save is still pending
      expect(win.Mods.getEnabledMods()).to.include('_bolin')
    })
  })

  it('keeps the mods the user enabled by hand', () => {
    cy.window().then(win => {
      expect(withSettings(win, {modListEnabled: ['somemod']})).to.include('somemod')
    })
  })
})
