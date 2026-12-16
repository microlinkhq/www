import React, { useMemo } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import {
  SegmentedControl,
  SegmentedTabs
} from 'components/elements/SegmentedControl/SegmentedControl'
import { useClipboard } from 'components/hook/use-clipboard'
import { useQueryState } from 'components/hook/use-query-state'
import { brandToDesignMd, brandNameOf, hostnameOf } from 'helpers/design-md'
import { colorTokensOf, typographyTokensOf } from 'helpers/design-md-tokens'
import { Colors } from './colors'
import { Components } from './components'
import { Layout } from './layout'
import { Logo } from './logo'
import { LinkButton } from './shared'
import { AGENT_PROMPT, Sidebar } from './sidebar'
import { Source } from './source'
import { Typography } from './typography'
import { useBrandFonts } from './use-brand-fonts'

const VIEWS = [
  { value: 'preview', label: 'Preview' },
  { value: 'design-md', label: 'DESIGN.md' },
  { value: 'json', label: 'JSON' }
]
const COLOR_SCHEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' }
]
const COMPONENT_NAMES = ['button', 'link', 'input', 'card', 'nav']
const EMPTY_FONTS = []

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
    {label}
  </Text>
)

const Header = ({
  brand,
  name,
  hostname,
  isExample,
  colorScheme,
  onColorScheme,
  onCopy,
  onDownload
}) => (
  <Flex
    css={theme({
      gap: 3,
      alignItems: ['flex-start', 'center'],
      flexDirection: ['column', 'row'],
      justifyContent: 'space-between'
    })}
  >
    <Flex css={theme({ gap: 3, alignItems: 'center', minWidth: 0 })}>
      {brand.logo?.icon && (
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
          {isExample && (
            <Text
              as='span'
              css={theme({
                fontSize: 0,
                color: 'link',
                px: 2,
                borderRadius: 4,
                bg: 'gray1'
              })}
            >
              Example
            </Text>
          )}
        </Flex>
      </Box>
    </Flex>
    <Flex css={theme({ gap: 3, flexShrink: 0, alignItems: 'center' })}>
      <SegmentedControl
        name='Color scheme'
        options={COLOR_SCHEMES}
        value={colorScheme}
        onChange={onColorScheme}
      />
      <LinkButton onClick={onCopy}>Copy</LinkButton>
      <LinkButton onClick={onDownload}>Download</LinkButton>
    </Flex>
  </Flex>
)

const Preview = ({ brand, name, fontStatus }) => (
  <>
    <Logo brand={brand} />
    <Colors brand={brand} />
    <Typography brand={brand} name={name} fontStatus={fontStatus} />
    <Components brand={brand} />
    <Layout brand={brand} />
  </>
)

export const Results = ({
  brand,
  url,
  isExample,
  colorScheme = 'light',
  onColorScheme = () => {}
}) => {
  const [query, setQuery] = useQueryState()
  const [ClipboardComponent, toClipboard] = useClipboard()
  const view = VIEWS.some(option => option.value === query.view)
    ? query.view
    : 'preview'
  const name = brandNameOf(url)
  const hostname = hostnameOf(url)
  const markdown = useMemo(() => brandToDesignMd(brand, url), [brand, url])
  const json = useMemo(() => JSON.stringify(brand, null, 2), [brand])
  const fontStatus = useBrandFonts(brand.typography?.fonts ?? EMPTY_FONTS)

  const stats = [
    [Object.keys(colorTokensOf(brand.colors)).length, 'colors'],
    [
      Object.keys(typographyTokensOf(brand.typography?.scale)).length,
      'type styles'
    ],
    [
      COMPONENT_NAMES.filter(component => brand.components?.[component]).length,
      'components'
    ],
    [markdown.split('\n').length, 'lines']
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
        isExample={isExample}
        colorScheme={colorScheme}
        onColorScheme={onColorScheme}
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
            <Preview brand={brand} name={name} fontStatus={fontStatus} />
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
