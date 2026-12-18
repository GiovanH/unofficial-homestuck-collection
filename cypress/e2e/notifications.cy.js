describe('notifications', () => {
  before(() => {
    cy.openAppDefault()
  })

  const prevPage = (mspa_id) => String(mspa_id - 1).padStart(6, '0')

  const triggerNotif = (mspa_id) => {
    cy.newReaderToPage(prevPage(mspa_id))
    // cy.get('.pageNavigation a.nextArrowLink').click()
    // cy.pageMustBe(`/mspa/${mspa_id}`) // swfnav
    cy.jumpBoxNav(`/mspa/${mspa_id}`)
  }

  describe('notification element', () => {
    // it("doesn't double scroll (manual test)", () => {
    //   cy.window().then((win) => {
    //     cy.writeSetting(win, 'forceScrollBar', true)
    //     triggerNotif('002340')
    //     cy.get('ul.notifWrapper')
    //       .get('li.notif')
    //       .then(() => {
    //         win.vm.$updateNewReader('002339', true);
    //         win.setTimeout(() => {debugger}, 1)
    //       })
    //   })
    // })

    it("stacks", () => {
      // endofhs not working? manually trigger
      cy.newReaderToPage('010029')
      cy.jumpBoxNav(`/mspa/010030`)
      // cy.wait()
      // cy.jumpBoxNav(`/`)
      cy.window().its('vm')
        .invoke("$popNotifFromPageId", '010030')

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 3)
      cy.get('ul.notifWrapper')
        .get('li.notif').get('button.close')
        .first().click()

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 2)
      cy.get('ul.notifWrapper')
        .get('li.notif').get('button.close')
        .last().click()

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 1)
      cy.get('ul.notifWrapper')
        .get('li.notif').get('button.close')
        .click()

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 0)
    })

    it("navigate to pages", () => {
      triggerNotif('002340')

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .click()

      cy.pageMustBe('/music/album/homestuck-vol-1')
    })

    it("have thumbnails", () => {
      triggerNotif('002340')

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .get('img.thumb')
        .srcEndsWith("/notif_hsvol1.png");
    })

    it("don't block screen", () => {
      triggerNotif('002340')

      cy.jumpBoxNav('/')
      cy.contains("Decoding Tools").click()
    })

    it("are manually closable", () => {
      triggerNotif('002340')

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 1)

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .get('button.close')
        .click()

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 0)
    })

    it("close themselves", () => {
      triggerNotif('002340')

      cy.get('ul.notifWrapper')
        .get('li.notif')
        .should('have.lengthOf', 1)

      cy.get('ul.notifWrapper')
        .get('li.notif', {timeout: 20000})
        .should('have.lengthOf', 0)
    })
  })

  describe('minor', () => {
    // 001942 triggers one news post
    it("respects setting", () => {
      // newReaderToPage resets storage, so change the setting after it
      for (const enabled of [true, false]) {
        cy.newReaderToPage('001942')
        cy.window().then((win) => cy.writeSetting(win, 'subNotifications', enabled))
        cy.jumpBoxNav('/mspa/001943')
        if (enabled) {
          cy.contains('li.notif', 'News posted').should('exist')
        } else {
          // eslint-disable-next-line cypress/no-unnecessary-waiting
          cy.wait(2000)
          cy.contains('li.notif', 'News posted').should('not.exist')
        }
      }
    })

    // The gap after 008752 spans 14 news posts, well over maxActiveNotifs, so
    // they collapse into a single "New news posts" notification
    it("groups a flood of news posts behind a real link", () => {
      cy.newReaderToPage('008751')
      cy.window().then((win) => cy.writeSetting(win, 'subNotifications', true))
      cy.jumpBoxNav('/mspa/008752')

      cy.contains('li.notif', 'new news posts').click()
      // News ids are dates, like 10-17-13
      cy.location('pathname').should('match', /^\/news\/[\d-]+$/)
    })
  })
})
