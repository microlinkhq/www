import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { ComparisonTable } from 'components/patterns/ProductStory/comparison'
import { Story } from 'story'

import { CellNote, CellValue, FeatureTable, TableScroll } from './Table'
import { CACHE_TTL_RANGE } from 'helpers/plan-timeouts'

const COMPARISON_ROWS = [
  { feature: 'Screenshot capture', microlink: true, acme: true },
  {
    feature: 'Built-in proxy',
    href: '/docs/api/parameters/proxy',
    note: 'Residential pool, rotated per request.',
    microlink: true,
    acme: false
  },
  {
    feature: 'Response caching',
    microlink: `${CACHE_TTL_RANGE}`,
    acme: 'Your code'
  },
  { feature: 'Ad blocking', microlink: 'Blocked by default', acme: 'Partial' },
  {
    feature: 'Firefox',
    note: 'The other tool wins here, and the table says so.',
    microlink: false,
    acme: true
  }
]

const PROSE_ROWS = [
  {
    job: 'The browser binary',
    self: 'Chrome downloads on install: about 170 MB on macOS, 282 MB on Linux.',
    microlink: 'Nothing to download. Your code makes an HTTP call.'
  },
  {
    job: 'Serverless packaging',
    self: 'Lambda caps a zip deployment at 250 MB unzipped, layers included.',
    microlink: 'No layer, no package budget to fit.'
  },
  {
    job: 'Zombie processes',
    self: 'Reap leftover Chrome processes with dumb-init or docker --init.',
    microlink: 'A fresh browser context per call, destroyed after the response.'
  }
]

const DATA_ROWS = [
  {
    request: 'Standard domain, no flags',
    credits: '1 credit',
    pages: '100,000 pages'
  },
  {
    request: 'JavaScript rendering',
    credits: '10 credits',
    pages: '10,000 pages'
  },
  {
    request: 'Microlink, any of the above',
    credits: '1 request',
    pages: '25,000 pages'
  }
]

const PROSE_COLUMNS = [
  { key: 'job', label: 'The job' },
  { key: 'self', label: 'Running it yourself' },
  { key: 'microlink', label: 'Microlink' }
]

const DATA_COLUMNS = [
  { key: 'request', label: 'Request' },
  { key: 'credits', label: 'Credits' },
  { key: 'pages', label: 'Pages for $49' }
]

const VALUES = [
  ['true', true],
  ['false', false],
  ['string', 'One parameter'],
  ['long string', 'createBrowserContext() per job']
]

const Label = ({ children }) => (
  <Text
    css={theme({ pb: 2, fontFamily: 'mono', fontSize: 0, color: 'black60' })}
  >
    {children}
  </Text>
)

const Frame = ({ children }) => (
  <Box css={theme({ width: '100%', maxWidth: '960px' })}>{children}</Box>
)

const StoryTable = ({ columns, rows, interactive }) => {
  const [rowHeader, ...valueColumns] = columns

  return (
    <TableScroll>
      <FeatureTable interactive={interactive}>
        <thead>
          <tr>
            {columns.map(({ key, label }) => (
              <th key={key} scope='col'>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row[rowHeader.key]}>
              <th scope='row'>{row[rowHeader.key]}</th>
              {valueColumns.map(({ key }) => (
                <td key={key}>{row[key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </FeatureTable>
    </TableScroll>
  )
}

const comparisonCode = `
import { ComparisonTable } from 'components/patterns/ProductStory'

export default () => (
  <ComparisonTable
    columns={['Microlink', 'Acme']}
    competitorKey='acme'
    rows={[
      { feature: 'Screenshot capture', microlink: true, acme: true },
      { feature: 'Built-in proxy', note: 'Residential pool.', microlink: true, acme: false },
      { feature: 'Response caching', microlink: '${CACHE_TTL_RANGE}', acme: 'Your code' }
    ]}
  />
)
`

const proseCode = `
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'

export default () => (
  <TableScroll>
    <FeatureTable>
      <thead>
        <tr>
          <th scope='col'>The job</th>
          <th scope='col'>Running it yourself</th>
          <th scope='col'>Microlink</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope='row'>Serverless packaging</th>
          <td>Lambda caps a zip deployment at 250 MB.</td>
          <td>No layer, no package budget to fit.</td>
        </tr>
      </tbody>
    </FeatureTable>
  </TableScroll>
)
`

const dataCode = `
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'

export default () => (
  <TableScroll>
    <FeatureTable>
      <thead>
        <tr>
          <th scope='col'>Request</th>
          <th scope='col'>Credits</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope='row'>Standard domain, no flags</th>
          <td>1 credit</td>
        </tr>
      </tbody>
    </FeatureTable>
  </TableScroll>
)
`

export default {
  title: 'Elements/Table'
}

export const Comparison = () => (
  <Story name='ComparisonTable' code={comparisonCode}>
    <Frame>
      <ComparisonTable
        columns={['Microlink', 'Acme']}
        rows={COMPARISON_ROWS}
        competitorKey='acme'
      />
    </Frame>
  </Story>
)

export const Prose = () => (
  <Story name='Prose' code={proseCode}>
    <Frame>
      <StoryTable columns={PROSE_COLUMNS} rows={PROSE_ROWS} />
    </Frame>
  </Story>
)

export const Data = () => (
  <Story name='Data' code={dataCode}>
    <Frame>
      <StoryTable columns={DATA_COLUMNS} rows={DATA_ROWS} />
    </Frame>
  </Story>
)

const interactiveCode = `
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'

export default () => (
  <TableScroll>
    <FeatureTable interactive>
      <thead>
        <tr>
          <th scope='col'>Request</th>
          <th scope='col'>Credits</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope='row'>Standard domain, no flags</th>
          <td>1 credit</td>
        </tr>
      </tbody>
    </FeatureTable>
  </TableScroll>
)
`

export const Interactive = () => (
  <Story name='Interactive' code={interactiveCode}>
    <Frame>
      <StoryTable interactive columns={DATA_COLUMNS} rows={DATA_ROWS} />
    </Frame>
  </Story>
)

export const Values = () => (
  <Story name='CellValue'>
    <Frame>
      <TableScroll>
        <FeatureTable>
          <thead>
            <tr>
              <th scope='col'>Value</th>
              <th scope='col'>Rendered</th>
            </tr>
          </thead>
          <tbody>
            {VALUES.map(([name, value]) => (
              <tr key={name}>
                <th scope='row'>
                  {name}
                  <CellNote>value={JSON.stringify(value)}</CellNote>
                </th>
                <td>
                  <CellValue value={value} />
                </td>
              </tr>
            ))}
          </tbody>
        </FeatureTable>
      </TableScroll>
      <Box css={theme({ pt: 3 })}>
        <Label>
          true renders a check, false a dash, anything else as centered text.
        </Label>
      </Box>
    </Frame>
  </Story>
)
