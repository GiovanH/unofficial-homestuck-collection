// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//

// Program setup

// Clean cutoffs between app sessions
function retireApp(win) {
  const root = win.vm && win.vm.$localData && win.vm.$localData.root
  if (root) root.applySaveIfPending()
  if (win.localstore) {
    win.localstore.set = () => {} // every localstore write goes through set
    win.appRetired = true
  }
}

// Use instead of cy.session to do UHC localdata saves
Cypress.Commands.add('switchSession', (...args) => {
  cy.window({log: false}).then(retireApp)
  cy.session(...args)
  cy.window({log: false}).then(win => { if (win.appRetired) cy.reload() })
})

Cypress.Commands.add('factoryResetToWizard', () => {
  cy.window().then((win) => {
    // Leaving the VM alive will re-store our localStorage; clear it first!
    retireApp(win)
    win.location.href = 'about:blank'
    cy.clearAllLocalStorage()
  })
  cy.visit('/')
})

Cypress.Commands.add('setupDefault', () => {
  cy.switchSession(
    "newReaderSession",
    () => {
      cy.factoryResetToWizard()
      cy.get('.wizardNavigation > button.next').click()
      cy.get('button.next').click()
      cy.get('button.next').click()
      cy.get('button.next').click()
      cy.get('button.letsroll').click()
    },
    {
      cacheAcrossSpecs: true,
      validate: () => {
        cy.window()
          .its('localStorage.assetDir')
          .should('equal', '"web"')
        cy.window()
          .should(window => {
            const new_reader = JSON.parse(window.localStorage.settings).newReader
            expect(new_reader).to.deep.eq({"current": "001901", "limit": "001902"})
          }, { timeout: 100 })
      }
    }
  )
})

Cypress.Commands.add('setupArchive', () => {
  cy.switchSession(
    "archiveReaderSession",
    () => {
      cy.factoryResetToWizard()
      cy.get('.wizardNavigation > button.next').click()
      cy.get('.next').click()
      cy.get('.bigButtonRow > button').click()
      cy.get('.next').click()
      cy.get('.letsroll').click()
    },
    {
      cacheAcrossSpecs: true,
      validate: () => {
        cy.window()
          .its('localStorage.assetDir')
          .should('equal', '"web"')
        cy.window()
          .should(window => {
            const new_reader = JSON.parse(window.localStorage.settings).newReader
            expect(new_reader).to.deep.eq({ "current": false, "limit": false })
          }, { timeout: 100 })
      }
    }
  )
})

Cypress.Commands.add('openAppDefault', () => {
  cy.setupDefault()
  cy.visit('/#/')
  // Reset newReader to page 1
  cy.window().invoke('vm.$updateNewReader', '001901', true)
})

Cypress.Commands.add('openAppArchive', () => {
  cy.setupArchive()
  cy.visit('/#/')
  cy.window().its('vm.$isNewReader').should('be.false', 'not new reader')
})

Cypress.Commands.add('newReaderToPage', (mspa_id) => {
  cy.setupDefault()
  cy.visit('/#/')
  // Reset newReader to page 1
  cy.window().invoke('vm.$updateNewReader', mspa_id, true)
  // $isNewReader returns the limit page, not a bool
  cy.window().its('vm.$isNewReader').should('be.ok', 'is new reader')
  cy.jumpBoxNav(`/mspa/${mspa_id}`)
})

// Automatic checks

Cypress.Commands.add('screenshotRepr', (name_override) => {
  cy.screenshot(name_override, {overwrite: true})
})

Cypress.Commands.add('jumpBoxNav', (dest, options) => {
  options = options || {}
  cy.window({ log: false })
    .invoke('vm.$localData.root.TABS_PUSH_URL', dest);

  let validated_dest = false
  if (options.expect_redirect != true) {
    cy.pageMustBe((options.expect_redirect || dest))
    validated_dest = true
  }

  Cypress.log({
    name: 'UHC Tab Navigation',
    // shorter name for the Command Log
    displayName: 'uhcnav',
    message: `Navigate to ${dest}, validating=${validated_dest}}`,
    consoleProps: () => {
      // return an object which will
      // print to dev tools console on click
      return { dest, options, validated_dest }
    },
  })
  // TODO: Ensure page settles
  // cy.wait(1)


  // cy.window()
  //   .invoke('vm.app.openJumpbox')

  // cy.get('.jumpBoxInput').clear();
  // cy.get('.jumpBoxInput').type(dest, {delay: 2});
  // cy.get('.jumpBoxInput').type('{enter}');
})

Cypress.Commands.add(
  'srcEndsWith',
  {
    prevSubject: true,
  },
  (subject, endswith, attr) => {
    cy.wrap(subject)
      .should('have.attr', (attr || 'src'))
      // .its((attr || 'src'))
      .should(src => {
        expect(src.endsWith(endswith)).to.be.true;
      })
      .then(src => cy.expectValidAsset(src))
  }
)

Cypress.Commands.add('expectValidAsset', (src) => {
  // expect(src).to.include('localhost')

  if (src.includes('localhost') && !src.endsWith('mp4')) {
    cy.request(
      (src.endsWith('mp4') ? 'HEAD' : 'GET'),
      src,
      {retryOnStatusCodeFailure: true}
    ).then(resp => {
      expect(resp.status).to.eq(200)
      if (!src.endsWith('html') && !src.endsWith('htm')) {
        expect(resp.headers['content-type'].startsWith("text/html")).to.be.false;
      }
    })
  }
})

Cypress.Commands.add('pageMustBeComponent', (component, msg) => {
  cy.get('.tabFrame')
    // .debug()
    .invoke('children')
    .should('have.attr', 'data-component', component, msg);
})

Cypress.Commands.add('settingShouldEq', (key, value) => {
  cy.window().its(`window.vm.$localData.settings['${key}']`)
    // .invoke(key)
    .should('eq', value)
})

Cypress.Commands.add('writeSetting', (win, key, value) => {
  win.vm.$localData.settings[key] = value
  win.vm.$root.app.archiveReload()

  // expect(win.localStorage.settings[key] == value).to.be.true
  cy.settingShouldEq(key, value)
})

Cypress.Commands.add('pageMustBe', (path, component) => {
  cy.get('.tabFrame')
    .its('[0]')
    .its('__vue__.isComponentLoaded')
    .should('eq', true)

  if (path != undefined) {
    cy.window({ log: false }).its('vm.$localData.VM.activeTabObject.url')
      .should('eq', path, `vm has path ${path}`)
    cy.document({ log: false }).its('location.pathname', {timeout: 5_000})
      .should('eq', path, `browser has path ${path}`)
  }

  if (component) {
    cy.pageMustBeComponent(component, `${path} is component ${component}`)
  }
})

// Utility

Cypress.Commands.add('waitForConsoleLog', (win, logMessage) => {
  return new Cypress.Promise((resolve) => {
    const originalConsoleLog = win.console.log;
    originalConsoleLog("Stubbing console")
    cy.stub(win.console, 'log').callsFake((...args) => {
      originalConsoleLog(...args);
      if (args.join(' ').includes(logMessage)) {
        win.console.log.restore()
        resolve();
      }
    });
  });
});

// https://stackoverflow.com/questions/58713418/verify-element-is-within-viewport-with-cypress
Cypress.Commands.add('isWithinViewport', { prevSubject: true }, (subject) => {
  const rect = subject[0].getBoundingClientRect();

  cy.window()
    .then(window => {
      expect(rect.top).to.be.within(0, window.innerHeight);
      expect(rect.right).to.be.within(0, window.innerWidth);
      expect(rect.bottom).to.be.within(0, window.innerHeight);
      expect(rect.left).to.be.within(0, window.innerWidth);
    })

  // return subject;
});

Cypress.Commands.add('isOutsideViewport', { prevSubject: true }, (subject) => {
    const rect = subject[0].getBoundingClientRect();

    cy.window()
      .then(window => {
        expect(rect.top).not.to.be.within(0, window.innerHeight);
        expect(rect.right).not.to.be.within(0, window.innerWidth);
        expect(rect.bottom).not.to.be.within(0, window.innerHeight);
        expect(rect.left).not.to.be.within(0, window.innerWidth);
      })

  // return subject;
});
// TODO: settings helper
