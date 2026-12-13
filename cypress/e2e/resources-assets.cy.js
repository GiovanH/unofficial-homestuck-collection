describe('no missing files', () => {
  before(() => {
    cy.openAppDefault()
    cy.jumpBoxNav('/about')
  })

  const chunked = (chunks, promise_a, ppcb_a, cb, chunks_done) => {
    for (var i = 0; i < chunks; i++) {
      const chunk_i = i;
      if (chunk_i <= (chunks_done || 0)) continue

      it(`chunk ${chunk_i}`, () => {
        promise_a().then((a_ret) => {
          const array = ppcb_a(a_ret)
          for (var array_index = 0; array_index < array.length; array_index++) {
            if ((array_index % chunks) == chunk_i) {
              cb(array[array_index])
            }
          }
        })
      })
    }
  }

  // TODO: Verify all linked images (like tinyurl) are cdn redirected

  // TODO: Test music images after hsmusic

  describe("can resolve all images in adventure", () => {
    chunked(
      100,
      () => cy.window(),
      (window) => {
        const media_urls = Object.values(window.vm.$archive.mspa.story)
          .reduce((acc, page) => [...acc, ...page.media], [])

         return [...new Set(media_urls)]
      },
      (href) => {
        cy.window()
          .invoke('vm.$getResourceURL', href)
          .should('exist')
        //   .then(resolved_url => {
        //     if (!resolved_url.includes('homestuck.com')) {
        //       cy.expectValidAsset(resolved_url)
        //     }
        // })
      },
      0
    )
  })

  // describe("can resolve all images in adventure", () => {
  //   const chunks = 100
  //   const chunks_done = 9
  //   for (var i = 0; i < chunks; i++) {
  //     const chunk_i = i;
  //     if (chunk_i <= chunks_done) continue

  //     it(`chunk ${chunk_i}`, () => {
  //       cy.window().then((window) => {
  //         const media_urls = Object.values(window.vm.$archive.mspa.story)
  //           .reduce((acc, page) => [...acc, ...page.media], [])

  //         const array = [...new Set(media_urls)]
  //         for (var array_index = 0; array_index < array.length; array_index++) {
  //           if ((array_index % chunks) == chunk_i) {
  //             const href = array[array_index]

  //             cy.wrap(window)
  //               .invoke('vm.$getResourceURL', href)
  //               .should('exist')
  //               .then(resolved_url => {
  //                 if (resolved_url.includes('localhost')) {
  //                   cy.expectValidAsset(resolved_url)
  //                 }
  //               })
  //           }
  //         }
  //       })
  //     })
  //   }
  // })
})
