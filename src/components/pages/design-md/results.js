import React, { useMemo } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { useClipboard } from 'components/hook/use-clipboard'
import { useQueryState } from 'components/hook/use-query-state'
import { brandToDesignMd, brandNameOf, hostnameOf } from 'helpers/design-md'
import {
  colorTokensOf,
  fontsOf,
  typographyTokensOf
} from 'helpers/design-md-tokens'
import { Colors } from './colors'
import { CopyProvider } from './copy'
import { COMPONENT_NAMES, Components } from './components'
import { Layout } from './layout'
import { Logo } from './logo'
import { LinkButton, plural } from './shared'
import { AGENT_PROMPT, Sidebar } from './sidebar'
import { Source } from './source'
import { Typography } from './typography'
import { useBrandFonts } from './use-brand-fonts'

const VIEWS = [
  { value: 'preview', label: 'Preview' },
  { value: 'design-md', label: 'DESIGN.md' },
  { value: 'json', label: 'JSON' }
]

const panelId = value => `design-md-panel-${value}`
const tabId = value => `design-md-tab-${value}`

const download = (markdown, hostname) => {
  const blob = new Blob([markdown], { type: 'text/markdown' })
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = `${hostname}.DESIGN.md`
  anchor.click()
  URL.revokeObjectURL(href)
}

const Stat = ({ value, label }) => (
  <Text as='span' css={theme({ fontSize: 0, color: 'black60' })}>
    <Text
      as='span'
      css={theme({ fontSize: 1, color: 'black', fontWeight: 'bold', pr: 1 })}
    >
      {value}
    </Text>
    {plural(value, label)}
  </Text>
)

const Header = ({ brand, name, hostname, onCopy, onDownload }) => (
  <Flex
    css={theme({
      gap: 3,
      alignItems: ['flex-start', 'center'],
      flexDirection: ['column', 'row'],
      justifyContent: 'space-between'
    })}
  >
    <Flex css={theme({ gap: 3, alignItems: 'center', minWidth: 0 })}>
      {brand.logo?.icon?.url && (
        <Box
          as='img'
          src={brand.logo.icon.url}
          alt=''
          css={theme({
            width: '48px',
            height: '48px',
            borderRadius: 3,
            objectFit: 'contain',
            flexShrink: 0
          })}
        />
      )}
      <Box css={theme({ minWidth: 0 })}>
        <Flex css={theme({ gap: 2, alignItems: 'baseline', flexWrap: 'wrap' })}>
          <Text
            as='h2'
            css={theme({ fontSize: 2, fontWeight: 'bold', color: 'black' })}
          >
            {name}
          </Text>
          <Text as='span' css={theme({ fontSize: 0, color: 'black60' })}>
            {hostname}
          </Text>
        </Flex>
      </Box>
    </Flex>
    <Flex css={theme({ gap: 3, flexShrink: 0, alignItems: 'center' })}>
      <LinkButton onClick={onCopy}>Copy</LinkButton>
      <LinkButton onClick={onDownload}>Download</LinkButton>
    </Flex>
  </Flex>
)

const Preview = ({ brand, name, fontStatus }) => (
  <Box
    css={theme({
      mt: 4,
      p: [3, 4],
      border: 1,
      borderColor: 'black10',
      borderRadius: 3,
      minWidth: 0,
      '& > section:first-of-type': { pt: 0 }
    })}
  >
    <Logo brand={brand} />
    <Colors brand={brand} />
    <Typography brand={brand} name={name} fontStatus={fontStatus} />
    <Components brand={brand} />
    <Layout brand={brand} />
  </Box>
)

export const Results = ({ brand, url }) => {
  const [query, setQuery] = useQueryState()
  const [ClipboardComponent, toClipboard] = useClipboard()
  const copyValue = (value, label) =>
    toClipboard({ copy: value, text: `Copied ${label}` })
  const view = VIEWS.some(option => option.value === query.view)
    ? query.view
    : 'preview'
  const name = brandNameOf(url)
  const hostname = hostnameOf(url)
  const markdown = useMemo(() => brandToDesignMd(brand, url), [brand, url])
  const json = useMemo(() => JSON.stringify(brand, null, 2), [brand])
  const fonts = useMemo(() => fontsOf(brand.typography), [brand])
  const fontStatus = useBrandFonts(fonts)

  const stats = [
    [Object.keys(colorTokensOf(brand.colors)).length, 'color'],
    [
      Object.keys(typographyTokensOf(brand.typography?.scale)).length,
      'type style'
    ],
    [
      COMPONENT_NAMES.filter(component => brand.components?.[component]).length,
      'component'
    ],
    [markdown.split('\n').length, 'line']
  ]

  return (
    <Box
      css={theme({
        mt: 4,
        p: [3, 4],
        border: 1,
        borderColor: 'black10',
        borderRadius: 4,
        bg: 'white',
        minWidth: 0,
        textAlign: 'left'
      })}
    >
      <Header
        brand={brand}
        name={name}
        hostname={hostname}
        onCopy={() =>
          toClipboard({
            copy: markdown,
            text: 'DESIGN.md copied to your clipboard.'
          })}
        onDownload={() => download(markdown, hostname)}
      />
      <Flex
        css={theme({
          pt: 3,
          gap: 3,
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap'
        })}
      >
        <SegmentedTabs
          label='Result view'
          options={VIEWS}
          value={view}
          onChange={value => setQuery({ view: value })}
          tabId={tabId}
          panelId={panelId}
        />
        <Flex css={theme({ gap: 3, flexWrap: 'wrap' })}>
          {stats.map(([value, label]) => (
            <Stat key={label} value={value} label={label} />
          ))}
        </Flex>
      </Flex>
      <Box
        id={panelId(view)}
        role='tabpanel'
        aria-labelledby={tabId(view)}
        css={theme({
          display: 'grid',
          gridTemplateColumns: ['1fr', '1fr', '1fr 240px'],
          gap: [0, 0, 4],
          minWidth: 0
        })}
      >
        <Box css={theme({ minWidth: 0 })}>
          {view === 'preview' && (
            <CopyProvider value={copyValue}>
              <Preview brand={brand} name={name} fontStatus={fontStatus} />
            </CopyProvider>
          )}
          {view === 'design-md' && <Source code={markdown} label='DESIGN.md' />}
          {view === 'json' && <Source code={json} label='Brand API response' />}
        </Box>
        <Sidebar
          brand={brand}
          onCopyPrompt={() =>
            toClipboard({
              copy: AGENT_PROMPT,
              text: 'Prompt copied to your clipboard.'
            })}
        />
      </Box>
      <ClipboardComponent />
    </Box>
  )
}
