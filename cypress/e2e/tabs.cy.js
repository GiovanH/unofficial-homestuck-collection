describe('tabs', () => {
  before(() => {
    cy.openAppArchive()
    cy.window().then(win => cy.writeSetting(win, 'useTabbedBrowsing', true))
  })

  it('closing an unloaded tab leaves the loaded tabs alone', () => {
    cy.window().its('vm.$localData.root').then(localData => {
      for (let i = 0; i < 4; i++) localData.TABS_NEW(`/mspa/00${1901 + i}`)

      const [toClose, ...loaded] = localData.tabData.tabList.slice(-4)
      loaded.forEach(key => localData.TABS_PUSH_TO_LOADED_LIST(key))
      expect(localData.temp.loadedTabList).to.not.include(toClose)

      const loadedBefore = [...localData.temp.loadedTabList]
      localData.TABS_CLOSE(toClose)

      expect(localData.temp.loadedTabList).to.deep.equal(loadedBefore)
    })
  })
})
