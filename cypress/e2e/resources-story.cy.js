const libPageToStoryNum = {
  "sentinal": undefined,
  134: 1,
  135: 1,
  '000135': 1,
  136: 2,
  215: 2,
  216: 2,
  '000216': 2,
  217: undefined,
  "mc0000": undefined,
  "mc0001": 3,
  "mc0002": undefined,
  1891: 4,
  1892: 4,
  '001892': 4,
  1893: 5,
  1899: 5,
  1900: 5,
  '001900': 5,
  1901: 6,
  10029: 6,
  10030: 6,
  '010030': 6,
  10031: undefined
}

const libAllPages = {
  '1': 134,
  '2': 47,
  '3': 1,
  '4': 1673,
  '5': 8,
  '6': 8124,
  '7': 0,
  'ryanquest': 15
}
const libAllPagesSec = { ...libAllPages, '6': 8128 }

/* eslint-disable key-spacing */
const libVizToMspa = {
  "jailbreak 1":         {s: 1, p: "000002"},
  "jailbreak 134":       {s: 1, p: "000135"},
  "jailbreak 135":       {s: 1, p: "jb2_000000"},
  "jailbreak 136":       {s: undefined, p: undefined},
  "bard-quest 1":        {s: 2, p: "000136"},
  "bard-quest 136":      {s: undefined, p: undefined},
  "bard-quest 169":      {s: undefined, p: undefined},
  "blood-spade 1":       {s: 3, p: "mc0001"},
  "problem-sleuth 1":    {s: 4, p: "000219"},
  "problem-sleuth 218":  {s: 4, p: "000436"},
  "problem-sleuth 1673": {s: 4, p: "001891"},
  "problem-sleuth 1674": {s: 4, p: "001892"},
  "problem-sleuth 1675": {s: undefined, p: undefined},
  "beta 1":              {s: 5, p: "001893"},
  "homestuck 1":         {s: 6, p: "001901"},
  "homestuck 1900":      {s: 6, p: "003800"},
  "homestuck 1902":      {s: 6, p: "003802"},

  "homestuck 7363":      {s: 6, p: "009263"},
  "homestuck 7364":      {s: 6, p: "009264"},
  "homestuck 7365":      {s: 6, p: "009265"},

  "homestuck 3742":      {s: 6, p: "005642"},
  "homestuck 3743":      {s: 6, p: "005643"},
  "homestuck 3744":      {s: 6, p: "005644"},

  "homestuck 8129":      {s: 6, p: "010029"},
  "homestuck 8130":      {s: 6, p: "010030"},
  "homestuck 8131":      {s: undefined, p: undefined},
  "homestuck darkcage":  {s: 6, p: "darkcage"},
  "homestuck pony":      {s: 6, p: "pony"},
  // "homestuck pony3":     {s: undefined, p: undefined},
  "ryanquest 1":         {s: 'ryanquest', p: "000001"},
  "ryanquest 15":        {s: 'ryanquest', p: "000015"},
  "ryanquest 16":        {s: undefined, p: undefined}
}
const libMspaToViz = {
  "000002":              {s: 'jailbreak', p: "1"},
  "000135":              {s: 'jailbreak', p: "134"},
  "jb2_000000":          {s: 'jailbreak', p: "135"},
  "jailbreak 136":       undefined,
  "000136":              {s: 'bard-quest', p: "1"},
  "bard-quest 136":      undefined,
  "mc0001":              {s: 'blood-spade', p: "1"},
  "000219":              {s: 'problem-sleuth', p: "1"},
  "000436":              {s: 'problem-sleuth', p: "218"},
  "001891":              {s: 'problem-sleuth', p: "1673"},
  "001892":              {s: 'problem-sleuth', p: "1674"},
  "problem-sleuth 1675": undefined,
  "001893":              {s: 'beta', p: "1"},
  "001901":              {s: 'homestuck', p: "1"},
  "003800":              {s: 'homestuck', p: "1900"},
  "003802":              {s: 'homestuck', p: "1902"},
  "009263":              {s: 'homestuck', p: "7363"},
  "009264":              {s: 'homestuck', p: "7364"},
  "009265":              {s: 'homestuck', p: "7365"},
  "005642":              {s: 'homestuck', p: "3742"},
  "005643":              {s: 'homestuck', p: "3743"},
  "005644":              {s: 'homestuck', p: "3744"},
  "010029":              {s: 'homestuck', p: "8129"},
  "010030":              {s: 'homestuck', p: "8130"},
  // "pony3":               undefined,
  "darkcage":            {s: 'homestuck', p: "darkcage"},
  "pony":                {s: 'homestuck', p: "pony"},
  "homestuck pony3":     undefined,
  // "000001":              JSON.stringify({s: 'ryanquest', p: 1}),
  // "000015":              JSON.stringify({s: 'ryanquest', p: 15}),
}

// The secret pages are keyed the way the rest of resources.js spells them
const libPageToChapter = {
  135: 'Jailbreak',
  'jb2_000000': 'Jailbreak',
  136: 'Bard Quest',
  'mc0001': 'Blood Spade',
  1892: 'Problem Sleuth Epilogue',
  'pony': 'Homestuck Act 3',
  'darkcage': 'Homestuck Act 6 Intermission 1'
}

const expectMapValueEqual = (lib, fnprop) => {
  for (const query in lib) {
    const expected = lib[query]
    it(`${fnprop} should resolve ${query} correctly`, () => {
      cy.window()
        .invoke(fnprop, query)
        .should('equal', expected, { timeout: 100 })
    })
  }
}

const expectMap = (lib, fncb) => {
  for (const query in lib) {
    const expected = lib[query]
    it(`${query} should resolve correctly`, () => {
      const test_of_window = fncb(query, expected)
      cy.window()
        .should(test_of_window, { timeout: 100 })
    })
  }
}

describe('story logic', () => {
  before(() => { cy.openAppDefault() })

  describe('mspaToViz', () => {
    expectMap(libMspaToViz, (query, expected) => (window) => {
      expect(window.vm.$mspaToViz(query)).to.deep.eq(expected)
    })
  })

  describe('getAllPagesInStory', () => {
    expectMap(libAllPages, (query, expected) => (window) => {
      expect(window.vm.$getAllPagesInStory(query, false).length).to.deep.eq(expected)
    })
  })

  describe('getAllPagesInStory inclSecret', () => {
    expectMap(libAllPagesSec, (query, expected) => (window) => {
      expect(window.vm.$getAllPagesInStory(query, true).length).to.deep.eq(expected)
    })
  })

  describe('vizToMspa', () => {
    expectMap(libVizToMspa, (query, expected) => (window) => {
      const [b, p] = query.split(" ")
      expect(window.vm.$vizToMspa(b, p)).to.deep.eq(expected)
    })
  })

  describe('getStoryNum', () => {
    expectMapValueEqual(libPageToStoryNum, `vm.$getStoryNum`)
  })

  describe('getChapter', () => {
    expectMapValueEqual(libPageToChapter, `vm.$getChapter`)
  })
})
