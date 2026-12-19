import React, { useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  PenLine,
  FileText,
  Image as ImageIcon,
  Map,
  MapPin,
  Search,
  ShoppingBag,
  Type,
  Video
} from 'lucide-react'

import { theme } from 'theme'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

import GOOGLE_EXAMPLES from 'data/google-examples'
import {
  GOOGLE_VERTICALS,
  SUPPORTED_GOOGLE_SERVICES
} from 'helpers/search-landing'

import {
  getVerticalExampleOptions,
  getVerticalPreviewResult,
  parseJsonPayload
} from './utils'

import {
  HeroResultBrand,
  VerticalExampleGrid,
  VerticalExampleOptionIcon,
  VerticalExamplePanel,
  VerticalPreviewContent,
  VerticalExampleShell
} from './'

import { HeroResultCard } from './ResultCards'

export const VERTICAL_OUTPUT_TABS = [
  { value: 'json', label: 'JSON' },
  { value: 'preview', label: 'Preview' }
]

export const outputTabId = value => `vertical-output-tab-${value}`
export const outputPanelId = value => `vertical-output-panel-${value}`

const SURFACE_ICONS = {
  search: Search,
  news: FileText,
  images: ImageIcon,
  videos: Video,
  places: MapPin,
  maps: Map,
  shopping: ShoppingBag,
  scholar: BookOpen,
  patents: Award,
  autocomplete: Type
}

const SurfaceIcon = ({ icon, size }) => {
  const Icon = SURFACE_ICONS[icon]
  return Icon
    ? (
      <Icon
        size={size}
        aria-hidden='true'
        style={{ display: 'block', flexShrink: 0 }}
      />
      )
    : null
}

export const verticalTabId = id => `google-vertical-chip-${id}`
export const VERTICAL_PANEL_ID = 'vertical-example-grid'
export const exampleTabId = index => `vertical-example-tab-${index}`
export const EXAMPLE_PANEL_ID = 'vertical-example-output'

export const VERTICAL_OPTIONS = GOOGLE_VERTICALS.map(vertical => {
  const { icon } = SUPPORTED_GOOGLE_SERVICES.find(
    ({ id }) => id === vertical.id
  )
  return {
    value: vertical.id,
    label: vertical.name,
    icon: <SurfaceIcon icon={icon} size={14} />
  }
})

export const exampleOptions = (examples, activeIndex) =>
  examples.map((example, index) => {
    const isActive = index === activeIndex
    return {
      value: index,
      icon: (
        <VerticalExampleOptionIcon $active={isActive} aria-hidden='true'>
          <PenLine />
        </VerticalExampleOptionIcon>
      ),
      label: (
        <Box
          as='span'
          css={theme({
            display: 'block',
            minWidth: 0,
            overflowWrap: 'anywhere'
          })}
        >
          <Text
            as='span'
            css={theme({
              display: 'block',
              color: isActive ? 'secondary' : 'black70',
              fontSize: [1, 1, 2, 2],
              fontWeight: 'bold',
              lineHeight: 1
            })}
          >
            {example.label}
          </Text>
          <Text
            as='span'
            css={theme({
              display: 'block',
              mt: 2,
              color: 'black70',
              fontSize: [0, 0, 1, 1],
              lineHeight: 2
            })}
          >
            {example.description}
          </Text>
        </Box>
      )
    }
  })

const PlaygroundExamplesPanel = ({
  activeVerticalService,
  activeSurfaceLabel,
  activeVerticalExample,
  activeVerticalExamples,
  activeVerticalExampleIndex,
  setActiveVerticalExampleIndex
}) => (
  <VerticalExamplePanel
    css={theme({
      alignSelf: 'flex-start',
      minHeight: 0,
      height: 'auto',
      justifyContent: 'flex-start',
      border: 1,
      borderColor: 'black10'
    })}
  >
    <Box
      css={theme({
        px: [3, 3, 4, 4],
        py: [3, 3, 4, 4],
        borderBottom: 1,
        borderBottomColor: 'black10'
      })}
    >
      <Flex css={theme({ alignItems: 'flex-start', gap: 3 })}>
        {activeVerticalService && (
          <HeroResultBrand $size='64px'>
            <SurfaceIcon icon={activeVerticalService.icon} size={28} />
          </HeroResultBrand>
        )}
        <Box css={theme({ minWidth: 0 })}>
          <Text
            as='h2'
            css={theme({
              m: 0,
              color: 'black',
              fontSize: [2, 2, 3, 3],
              fontWeight: 'bold',
              lineHeight: 1
            })}
          >
            {activeSurfaceLabel}
          </Text>
          <Text
            as='p'
            css={theme({
              m: 0,
              mt: 2,
              color: 'black70',
              fontSize: [1, 1, 2, 2],
              lineHeight: 2
            })}
          >
            Found results for "{activeVerticalExample.label}" with structured
            data, ready for your workflow.
          </Text>
        </Box>
      </Flex>
    </Box>

    <Flex
      css={theme({
        px: [3, 3, 4, 4],
        minWidth: 0,
        flex: 'none',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        minHeight: 0
      })}
    >
      <Box css={theme({ py: [3, 3, 4, 4] })}>
        <SegmentedTabs
          look='cards'
          label='Example queries'
          options={exampleOptions(
            activeVerticalExamples,
            activeVerticalExampleIndex
          )}
          value={activeVerticalExampleIndex}
          onChange={setActiveVerticalExampleIndex}
          tabId={exampleTabId}
          panelId={() => EXAMPLE_PANEL_ID}
        />
      </Box>
    </Flex>
  </VerticalExamplePanel>
)

const PlaygroundOutputPanels = ({
  codeExampleLabel,
  jsonOutputLabel,
  activeVerticalExample,
  activeVerticalExampleIndex,
  activeVerticalPayload,
  activeVerticalPreview,
  activeOutputTab,
  setActiveOutputTab
}) => (
  <Flex
    id={EXAMPLE_PANEL_ID}
    role='tabpanel'
    aria-labelledby={exampleTabId(activeVerticalExampleIndex)}
    css={theme({
      alignSelf: 'stretch',
      minHeight: 0,
      height: ['auto', 'auto', 'auto', '100%'],
      maxHeight: ['none', 'none', 'none', '100%'],
      flexDirection: 'column',
      gap: 3,
      overflow: 'hidden'
    })}
  >
    <VerticalExamplePanel
      css={theme({
        border: 1,
        borderColor: 'black10',
        height: ['auto', 'auto', 'auto', '248px'],
        flexShrink: 0
      })}
    >
      <Flex
        id='vertical-output-panel-code'
        aria-label={codeExampleLabel}
        css={theme({
          flexDirection: 'column',
          flex: ['none', 'none', 'none', 1],
          minHeight: 0,
          height: ['auto', 'auto', 'auto', '100%'],
          py: 3
        })}
      >
        <CodeEditor
          language='javascript'
          showFade={false}
          showHeader={false}
          showTitle={false}
          showAction={false}
          aria-label={codeExampleLabel}
          css={theme({
            width: '100%',
            height: ['auto', 'auto', 'auto', '100%'],
            minHeight: 0,
            flex: ['none', 'none', 'none', 1],
            border: 0,
            borderRadius: 0,
            pt: 1
          })}
        >
          {activeVerticalExample.code}
        </CodeEditor>
      </Flex>
    </VerticalExamplePanel>

    <VerticalExamplePanel
      css={theme({
        border: 1,
        borderColor: 'black10',
        flex: ['none', 'none', 'none', 1],
        minHeight: ['320px', '320px', '320px', 0],
        overflow: 'hidden'
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          alignItems: 'center',
          justifyContent: 'flex-start',
          borderBottom: 1,
          borderBottomColor: 'black10',
          px: [3, 3, 4, 4],
          py: 3,
          flexShrink: 0
        })}
      >
        <SegmentedTabs
          label='Output format'
          options={VERTICAL_OUTPUT_TABS}
          value={activeOutputTab}
          onChange={setActiveOutputTab}
          tabId={outputTabId}
          panelId={outputPanelId}
        />
      </Flex>

      {activeOutputTab === 'json' && (
        <Flex
          id={outputPanelId('json')}
          role='tabpanel'
          aria-labelledby={outputTabId('json')}
          css={theme({
            flexDirection: 'column',
            flex: 1,
            minHeight: ['280px', '280px', '280px', 0],
            height: ['auto', 'auto', 'auto', 0],
            maxHeight: ['480px', '480px', '480px', 'none'],
            overflow: ['auto', 'auto', 'auto', 'hidden'],
            py: [2, 2, 3, 3]
          })}
        >
          <CodeEditor
            language='json'
            showFade={false}
            showHeader={false}
            showTitle={false}
            showAction={false}
            aria-label={jsonOutputLabel}
            css={theme({
              width: '100%',
              height: ['auto', 'auto', 'auto', '100%'],
              minHeight: ['240px', '240px', '240px', 0],
              flex: ['none', 'none', 'none', 1],
              overflowY: ['visible', 'visible', 'visible', 'auto'],
              overflowX: 'hidden',
              border: 0,
              borderRadius: 0,
              pt: 2
            })}
          >
            {JSON.stringify(activeVerticalPayload, null, 2)}
          </CodeEditor>
        </Flex>
      )}

      {activeOutputTab === 'preview' && (
        <Flex
          id={outputPanelId('preview')}
          role='tabpanel'
          aria-labelledby={outputTabId('preview')}
          css={theme({
            flexDirection: 'column',
            height: ['auto', 'auto', 'auto', 0],
            minHeight: ['280px', '280px', '280px', 0],
            maxHeight: ['480px', '480px', '480px', 'none'],
            flex: 1,
            minWidth: 0,
            overflowY: 'auto',
            overflowX: 'hidden'
          })}
        >
          <VerticalPreviewContent>
            <Box
              css={theme({
                px: [3, 3, 4, 4],
                overflow: 'hidden'
              })}
            >
              <HeroResultCard result={activeVerticalPreview} />
            </Box>
          </VerticalPreviewContent>
        </Flex>
      )}
    </VerticalExamplePanel>
  </Flex>
)

const Playground = () => {
  const [activeVerticalId, setActiveVerticalId] = useState(
    GOOGLE_VERTICALS[0].id
  )
  const [activeVerticalExampleIndex, setActiveVerticalExampleIndex] =
    useState(0)
  const [activeOutputTab, setActiveOutputTab] = useState('json')

  const activeVertical =
    GOOGLE_VERTICALS.find(vertical => vertical.id === activeVerticalId) ??
    GOOGLE_VERTICALS[0]

  const activeVerticalService =
    SUPPORTED_GOOGLE_SERVICES.find(
      service => service.id === activeVertical.id
    ) ?? null

  const activeVerticalExamples = useMemo(
    () =>
      getVerticalExampleOptions(
        activeVertical.id,
        GOOGLE_EXAMPLES[activeVertical.id]
      ),
    [activeVertical.id]
  )

  const activeVerticalExample = activeVerticalExamples[
    activeVerticalExampleIndex
  ] ??
    activeVerticalExamples[0] ?? { code: '', payload: '' }

  const activeVerticalPayload = useMemo(
    () => parseJsonPayload(activeVerticalExample.payload),
    [activeVerticalExample.payload]
  )

  const activeVerticalPreview = useMemo(
    () => getVerticalPreviewResult(activeVertical.id, activeVerticalPayload),
    [activeVertical.id, activeVerticalPayload]
  )

  const selectVertical = id => {
    if (id === activeVerticalId) return
    setActiveVerticalId(id)
    setActiveVerticalExampleIndex(0)
    setActiveOutputTab('json')
  }

  const activeSurfaceLabel = activeVerticalService?.label ?? activeVertical.name

  const playgroundStatus = `Showing ${activeSurfaceLabel} example: ${activeVerticalExample.label}`

  const codeExampleLabel = `Example code for ${activeSurfaceLabel}: ${activeVerticalExample.label}`

  const jsonOutputLabel = `JSON response for ${activeSurfaceLabel}: ${activeVerticalExample.label}`

  return (
    <Box
      id='playground'
      as='section'
      aria-label='Microlink Search playground'
      css={theme({ mt: 4 })}
    >
      <Text aria-live='polite' aria-atomic='true' css={visuallyHiddenCss}>
        {playgroundStatus}
      </Text>
      <VerticalExampleShell $accentColor={activeVertical.accentColor}>
        <Flex css={theme({ justifyContent: 'center', width: '100%' })}>
          <SegmentedTabs
            label='Supported search surfaces'
            options={VERTICAL_OPTIONS}
            value={activeVertical.id}
            onChange={selectVertical}
            tabId={verticalTabId}
            panelId={() => VERTICAL_PANEL_ID}
          />
        </Flex>

        <VerticalExampleGrid
          id={VERTICAL_PANEL_ID}
          role='tabpanel'
          aria-labelledby={verticalTabId(activeVertical.id)}
        >
          <PlaygroundExamplesPanel
            activeVerticalService={activeVerticalService}
            activeSurfaceLabel={activeSurfaceLabel}
            activeVerticalExample={activeVerticalExample}
            activeVerticalExamples={activeVerticalExamples}
            activeVerticalExampleIndex={activeVerticalExampleIndex}
            setActiveVerticalExampleIndex={setActiveVerticalExampleIndex}
          />
          <PlaygroundOutputPanels
            codeExampleLabel={codeExampleLabel}
            jsonOutputLabel={jsonOutputLabel}
            activeVerticalExample={activeVerticalExample}
            activeVerticalExampleIndex={activeVerticalExampleIndex}
            activeVerticalPayload={activeVerticalPayload}
            activeVerticalPreview={activeVerticalPreview}
            activeOutputTab={activeOutputTab}
            setActiveOutputTab={setActiveOutputTab}
          />
        </VerticalExampleGrid>
      </VerticalExampleShell>
    </Box>
  )
}

export default Playground
