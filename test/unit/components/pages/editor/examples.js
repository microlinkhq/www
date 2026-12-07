import { afterEach, expect, test, vi } from 'vitest'

import { EXAMPLES } from '../../../../../src/components/pages/editor/examples'
import { ENTRY_FILE } from '../../../../../src/components/pages/editor/shared'

const exampleFunction = id => {
  const source = EXAMPLES.find(example => example.id === id).files[ENTRY_FILE]
  const body = source
    .replace(/^import .*$/m, '')
    .replace('export default', 'return')
  const createClient = () => ({ function: (url, fn) => fn })
  // eslint-disable-next-line no-new-func
  return new Function('createClient', body)(createClient)
}

const createElement = ({
  tagName,
  type,
  attributes = {},
  labels,
  innerText = '',
  value = '',
  image
}) => ({
  tagName,
  localName: tagName.toLowerCase(),
  type,
  value,
  innerText,
  labels,
  getAttribute: name => attributes[name] ?? null,
  getClientRects: () => [{}],
  querySelector: () => image ?? null
})

const pageState = elements => {
  const body = { children: elements }
  elements.forEach(element => {
    element.parentElement = body
  })
  vi.stubGlobal('document', {
    body,
    title: 'Fixture',
    getElementById: id =>
      ({ 'country-label': { textContent: 'Country' } }[id] ?? null)
  })
  vi.stubGlobal('location', { href: 'https://example.com/' })
  vi.stubGlobal('getComputedStyle', () => ({ visibility: 'visible' }))
  const page = { $$eval: (selector, fn) => fn(elements) }
  return exampleFunction('page-state')({ page })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

test('page state names a select from its label, not its selected option', () => {
  const select = createElement({
    tagName: 'SELECT',
    labels: [{ textContent: 'Shipping speed' }],
    innerText: 'Express\nStandard'
  })
  select.selectedOptions = [{ textContent: 'Express' }]

  const { elements } = pageState([select])

  expect(elements[0]).toMatchObject({ role: 'select', text: 'Shipping speed' })
})

test('page state names a filled textarea from aria-labelledby, not its content', () => {
  const textarea = createElement({
    tagName: 'TEXTAREA',
    attributes: { 'aria-labelledby': 'country-label' },
    innerText: 'Some draft the visitor typed'
  })

  const { elements } = pageState([textarea])

  expect(elements[0]).toMatchObject({ role: 'textbox', text: 'Country' })
})

test('page state prefers a field label over its placeholder', () => {
  const input = createElement({
    tagName: 'INPUT',
    type: 'email',
    attributes: { placeholder: 'you@example.com…' },
    labels: [{ textContent: 'Email' }]
  })
  const unlabelled = createElement({
    tagName: 'INPUT',
    type: 'search',
    attributes: { placeholder: 'Search…' },
    labels: []
  })

  const { elements } = pageState([input, unlabelled])

  expect(elements.map(element => element.text)).toEqual(['Email', 'Search…'])
})

test('page state keeps naming links, buttons and images from their content', () => {
  const link = createElement({ tagName: 'A', innerText: '  Read   the docs ' })
  const submit = createElement({
    tagName: 'INPUT',
    type: 'submit',
    value: 'Send',
    labels: []
  })
  const imageInput = createElement({
    tagName: 'INPUT',
    type: 'image',
    attributes: { alt: 'Search' },
    labels: []
  })
  const iconLink = createElement({
    tagName: 'A',
    image: { getAttribute: () => 'Home' }
  })

  const { elements } = pageState([link, submit, imageInput, iconLink])

  expect(elements.map(({ role, text }) => ({ role, text }))).toEqual([
    { role: 'link', text: 'Read the docs' },
    { role: 'button', text: 'Send' },
    { role: 'button', text: 'Search' },
    { role: 'link', text: 'Home' }
  ])
})

const technologySignals = globals => {
  vi.stubGlobal('window', globals)
  vi.stubGlobal('document', {
    querySelector: () => null,
    scripts: [],
    querySelectorAll: () => []
  })
  const page = { evaluate: fn => fn() }
  return exampleFunction('technology-signals')({ page })
}

test('technology signals detect WordPress from its wp global', () => {
  expect(technologySignals({ wp: {} }).globals).toEqual(['WordPress'])
})

test('technology signals report technology names, not global names', () => {
  expect(technologySignals({ angular: {}, jQuery: () => {} }).globals).toEqual([
    'AngularJS',
    'jQuery'
  ])
  expect(technologySignals({ WordPress: {} }).globals).toEqual([])
})
