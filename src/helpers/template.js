import tpl from 'lodash/template'

import dataDemoLinks from '../../data/demo-links'

const demolinks = dataDemoLinks.reduce((acc, { id, data }) => {
  const screenshot = { url: `https://cdn.microlink.io/screenshot/${id}.png` }
  acc[id] = { ...data, screenshot }
  return acc
}, {})

const TEMPLATE_INTERPOLATE = /{{([\s\S]+?)}}/g

const isTemplate = str => typeof str === 'string' && str.includes('demolinks.')

export const template = (str = '') => {
  if (!isTemplate(str)) return str

  try {
    return tpl(str, { interpolate: TEMPLATE_INTERPOLATE })({ demolinks })
  } catch (err) {
    console.error(`[helpers/template] '${str}':`, err.message)
    return str
  }
}
