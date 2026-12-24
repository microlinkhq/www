import {
  borders,
  layout,
  colors,
  space,
  theme,
  fontSizes,
  radii,
  breakpoints
} from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import { SignupLink } from 'components/patterns/SignupLink'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { Check as CheckIcon } from 'lucide-react'
import Caption from 'components/patterns/Caption/Caption'
import BluePrintBackground from 'components/patterns/BluePrintBackground/BluePrintBackground'
import RaceContainer from 'components/patterns/RaceContainer/RaceContainer'
import FaqComponent from 'components/patterns/Faq/Faq'
import Layout from 'components/patterns/Layout'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { extractDomain } from 'helpers/extract-domain'
import { useBreakpoint } from 'components/hook/use-breakpoint'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { PROXY_LOCATION_COUNTRIES } from 'helpers/proxy-locations'
import { SCREENSHOT_API_BENCHMARK as BENCHMARK_DATA } from 'components/patterns/SpeedSection/screenshot-api-benchmark'
import {
  averageWithoutUrl,
  fieldClaims,
  ordinal,
  percentFaster
} from 'components/patterns/SpeedSection/claims'
import {
  DEFAULT_PLAN,
  ENTRY_VOLUME,
  STARTING_PRICE_EUR
} from 'helpers/pro-plans'

const FIELD = fieldClaims(BENCHMARK_DATA)

const APIFLASH_OUTLIER = averageWithoutUrl(
  BENCHMARK_DATA,
  'apiflash',
  'https://www.framer.com'
)

const NAME_LIST = new Intl.ListFormat('en-US', { type: 'conjunction' })

const SERVICES = Object.keys(BENCHMARK_DATA.results)
const SORTED_SERVICES = [...SERVICES].sort(
  (a, b) =>
    BENCHMARK_DATA.results[a].summary.avgColdDuration -
    BENCHMARK_DATA.results[b].summary.avgColdDuration
)

const SERVICE_COLORS = {
  microlink: colors.red6,
  apiflash: colors.orange6,
  screenshotapi: colors.grape7,
  screenshotmachine: colors.blue6,
  screenshotone: colors.pink6,
  urlbox: colors.teal6
}

const formatMs = ms => ms.toLocaleString('en-US', { maximumFractionDigits: 0 })

const formatMsDecimal = ms =>
  ms.toLocaleString('en-US', { maximumFractionDigits: 2 })

const SPACE_6 = `calc(${space[2]} - ${radii[1]})`
const SPACE_10 = `calc(${space[2]} + ${radii[1]})`
const SPACE_12 = `calc(${space[3]} - ${space[1]})`
const SPACE_14 = `calc(${space[3]} - ${radii[1]})`
const SPACE_20 = `calc(${space[3]} + ${space[1]})`
const SPACE_24 = `calc(${space[3]} + ${space[2]})`
const OFFSET_3 = `calc(${space[1]} - ${radii[1]} / 2)`
const NEGATIVE_SPACE_12 = `calc(${space[3]} * -0.75)`
const BREAKPOINT_SMALL_MAX = breakpoints[0]
const BREAKPOINT_MEDIUM_MAX = `calc(${breakpoints[1]} - ${radii[1]} / 2)`
const BREAKPOINT_COMPACT_MAX = `calc(${breakpoints[0]} - ${space[5]} - ${space[4]} - ${space[3]} - ${space[2]})`
const CAPTION_FONT_SIZE = [
  fontSizes[1],
  fontSizes[1],
  fontSizes[2],
  `calc(${fontSizes[2]} + ${radii[1]})`
]
const SUBSECTION_TITLE_FONT_SIZE = [
  `calc(${fontSizes[2]} + ${radii[1]})`,
  `calc(${fontSizes[2]} + ${space[1]})`,
  fontSizes[3],
  fontSizes[3]
]
const CTA_LINK_FONT_SIZE = [
  `calc(${fontSizes[2]} + ${space[1]})`,
  fontSizes[3],
  `calc(${fontSizes[3]} + ${radii[1]})`,
  `calc(${fontSizes[3]} + ${space[1]})`
]
const COMPARISON_SECTION_LABEL_CSS = theme({
  fontSize: 2,
  fontWeight: 'bold',
  letterSpacing: 0,
  color: 'black'
})

const ComparisonTable = styled('table')`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-variant-numeric: tabular-nums;

  th,
  td {
    padding: ${SPACE_10} ${SPACE_14};
    ${theme({ textAlign: 'left', fontSize: 0 })};
    border-bottom: ${borders[1]} ${colors.black05};

    @media (max-width: ${BREAKPOINT_SMALL_MAX}) {
      padding: ${space[2]} ${SPACE_10};
      ${theme({ fontSize: 0 })};
    }
  }

  th {
    ${theme({ fontFamily: 'mono', fontSize: 0, color: 'black' })};
    font-weight: 600;
    text-transform: uppercase;
    border-bottom: ${borders[1]} ${colors.black10};
  }

  td {
    ${theme({ fontFamily: 'mono', color: 'black' })};
  }

  th:last-child,
  td:last-child {
    @media (max-width: ${BREAKPOINT_COMPACT_MAX}) {
      display: none;
    }
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  tbody tr:hover {
    ${theme({ bg: 'black05' })};
  }
`

const UI_TAG_VARIANTS = {
  success: {
    color: 'green7',
    bg: 'green0',
    borderColor: 'green2'
  },
  warning: {
    color: 'yellow8',
    bg: 'yellow0',
    borderColor: 'yellow3'
  }
}

const SquareBadge = styled(Text).attrs({ as: 'span' })`
  ${({ $variant = 'success' }) => {
    const { bg, borderColor, color } =
      UI_TAG_VARIANTS[$variant] || UI_TAG_VARIANTS.success

    return theme({
      display: 'inline-flex',
      alignItems: 'center',
      fontFamily: 'mono',
      fontSize: '10px',
      fontWeight: 'bold',
      letterSpacing: 0,
      bg,
      borderRadius: 2,
      border: 1,
      borderColor,
      px: 1,
      textTransform: 'uppercase',
      color
    })
  }};
`

const ProviderNameWithTag = styled('span')`
  ${theme({ display: 'inline-flex', alignItems: 'center', gap: 1 })};
`

const PerUrlTable = styled('table')`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-variant-numeric: tabular-nums;
  table-layout: auto;

  @media (max-width: ${BREAKPOINT_MEDIUM_MAX}) {
    display: none;
  }

  th,
  td {
    padding: ${space[2]} ${SPACE_12};
    ${theme({ textAlign: 'right', fontSize: 0, fontFamily: 'mono' })};
    border-bottom: ${borders[1]} ${colors.black05};
    white-space: nowrap;
  }

  th {
    font-weight: 600;
    text-transform: uppercase;
    ${theme({ color: 'black', fontSize: 0 })};
    border-bottom: ${borders[1]} ${colors.black10};
  }

  th:first-child,
  td:first-child {
    text-align: left;
    font-weight: 500;
    ${theme({ color: 'black' })};
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  tbody tr:hover {
    ${theme({ bg: 'black05' })};
  }
`

const MobileCards = styled('div')`
  ${theme({ display: 'none', flexDirection: 'column' })};
  gap: ${SPACE_12};

  @media (max-width: ${BREAKPOINT_MEDIUM_MAX}) {
    ${theme({ display: 'flex' })};
  }
`

const MobileCard = styled('div')`
  ${theme({ borderRadius: 4, bg: 'white' })};
  border: ${borders[1]} ${colors.black10};
  overflow: hidden;
`

const MobileCardHeader = styled('div')`
  ${theme({
    fontFamily: 'mono',
    fontSize: 0,
    color: 'black',
    fontWeight: 'bold',
    bg: 'black05'
  })};
  padding: ${SPACE_10} ${SPACE_14};
  border-bottom: ${borders[1]} ${colors.black10};
  color: ${colors.black};
`

const MobileCardRow = styled('div')`
  ${theme({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontFamily: 'mono',
    fontSize: 0
  })};
  padding: ${space[2]} ${SPACE_14};
  font-variant-numeric: tabular-nums;
  border-bottom: ${borders[1]} ${colors.black05};

  &:last-child {
    border-bottom: 0;
  }
`

const MobileCardName = styled('span')`
  ${theme({ color: 'black' })};
  font-weight: 500;
`

const MobileCardTime = styled('span')`
  font-weight: ${({ $highlight }) => ($highlight ? 700 : 400)};
  color: ${({ $isMin, $isMax, $isSecond }) =>
    $isMin
      ? colors.green7
      : $isMax
        ? colors.red8
        : $isSecond
          ? colors.orange7
          : colors.black};
`

const CellHighlight = styled('span')`
  ${theme({ fontWeight: 'bold', color: 'green7' })};
`

const CellLoser = styled('span')`
  ${theme({ fontWeight: 'bold', color: 'red8' })};
`

const CellRunnerUp = styled('span')`
  ${theme({ color: 'orange7' })};
  font-weight: 600;
`

const Hero = () => (
  <BluePrintBackground as='section'>
    <Flex
      css={theme({
        position: 'relative',
        zIndex: 1,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pt: [4, 4, 5, 5],
        pb: [4, 4, 5, 5],
        px: 4,
        gap: [3, 3, 4, 4]
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          gap: [2, 2, 3, 3],
          mb: [2, 2, 3, 3]
        })}
      >
        <Subhead
          variant='gradient'
          forwardedAs='h1'
          css={theme({
            textAlign: 'center'
          })}
        >
          The Screenshot API
          <br />
          Performance Benchmark
        </Subhead>
        <Caption
          forwardedAs='div'
          css={theme({
            color: 'black',
            textAlign: 'center',
            width: '100%',
            fontSize: CAPTION_FONT_SIZE,
            px: [4, 4, 4, 0],
            maxWidth: layout.normal
          })}
        >
          Cold-start latency across 6&nbsp;providers and 7&nbsp;URLs.
          Zero&nbsp;caching.
          <br />
          Which is the fastest screenshot API?
        </Caption>
      </Flex>

      <RaceContainer
        benchmarkData={BENCHMARK_DATA}
        serviceColors={SERVICE_COLORS}
        highlightKey='microlink'
        flat
      />
    </Flex>
  </BluePrintBackground>
)

const MethodologyList = styled('ul')`
  ${theme({
    listStyle: 'none',
    p: 0,
    m: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 3
  })};
`

const MethodologyItem = styled('li')`
  ${theme({ position: 'relative', pl: SPACE_20 })};

  &::before {
    content: '';
    ${theme({
      position: 'absolute',
      left: 0,
      top: SPACE_14,
      width: SPACE_6,
      height: SPACE_6,
      borderRadius: '50%',
      bg: 'black'
    })};
  }

  @media (max-width: ${BREAKPOINT_MEDIUM_MAX}) {
    ${theme({ pl: 0 })};

    &::before {
      ${theme({ display: 'none' })};
    }
  }
`

const Methodology = () => (
  <Container
    as='section'
    css={theme({
      maxWidth: '100%',
      bg: 'pinky',
      py: [4, 4, 5, 5]
    })}
  >
    <Flex
      css={theme({
        flexDirection: 'column',
        maxWidth: layout.large,
        px: [4, 4, 4, 0],
        mx: 'auto',
        gap: [3, 3, 4, 4]
      })}
    >
      <Subhead
        variant='gradient'
        css={theme({
          textAlign: 'left'
        })}
      >
        Benchmark methodology &amp; testing architecture
      </Subhead>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        To keep the comparison reproducible, we built an open-source testing
        suite targeting 6 screenshot API providers (
        <Link href='/screenshot'>Microlink</Link>, ApiFlash, ScreenshotAPI,
        Screenshot&nbsp;Machine, ScreenshotOne, and Urlbox) against
        7&nbsp;real-world URLs.
      </Text>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        Here is exactly how the data was captured and&nbsp;aggregated:
      </Text>
      <MethodologyList>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>True Cold Starts:</strong> Every timed request bypassed the
            provider's response cache. The time runs from sending the request to
            the response headers, so render and capture are included and the
            image download is&nbsp;not.
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>Concurrent Execution:</strong> All 6 APIs ran in parallel,
            each working through the URLs in the same order at its own pace.
            Each API was asked for the same capture, mapped to its closest
            parameters in the{' '}
            <Link href='https://github.com/microlinkhq/screenshot-benchmark/tree/f49fd31be13bca306b6550aceed6e4d15e0182bc/adapters'>
              harness adapters
            </Link>
            .
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>10 Runs:</strong> The benchmark was executed 10 separate
            times over about two and a half hours on 10&nbsp;March&nbsp;2026.
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>Heavy Browser Workloads:</strong> We didn't just test simple
            viewport captures. The payload configurations forced high{' '}
            <Link href='/docs/api/parameters/viewport'>
              device scale factors
            </Link>{' '}
            (Retina/2&times; resolution),{' '}
            <Link href='/tools/website-screenshot/full-page'>
              full-page scrolling
            </Link>
            , and ad blocking where the API supports it, across a mix of static
            HTML and heavy React&nbsp;SPAs.
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>Outlier &amp; Error Mitigation:</strong> To keep one
            anomalous capture from skewing a result, we excluded captures that
            did not return a readable image (three ScreenshotAPI captures), then
            dropped the slowest remaining capture for each API and URL and
            averaged the&nbsp;rest.
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>Final Aggregation:</strong> After cleaning the dataset, we
            calculated the strict avg cold duration per URL, and summed them to
            find the total cold duration to determine the fastest
            overall&nbsp;provider.
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>Image Parity:</strong> Each API got the closest equivalent
            parameters, so quality, scale and ad blocking are not identical
            across providers. This benchmark compares speed only, not image
            quality or warm-cache&nbsp;performance.
          </Text>
        </MethodologyItem>
        <MethodologyItem>
          <Text
            css={theme({
              fontSize: [1, 1, 2, 2],
              color: 'black',
              lineHeight: 3
            })}
          >
            <strong>Public Data:</strong> All raw metrics, scripts, and
            configurations are{' '}
            <Link href='https://github.com/microlinkhq/screenshot-benchmark'>
              public on GitHub
            </Link>
            . Anyone can inspect, reproduce, or challenge the&nbsp;results.
          </Text>
        </MethodologyItem>
      </MethodologyList>
      <CalloutBox>
        <SquareBadge $variant='warning' css={theme({ mb: 3 })}>
          Transparency note
        </SquareBadge>
        <Text>
          <strong>Regarding ApiFlash:</strong> ApiFlash struggled with the
          framer.com payload. All 10 of its framer.com captures in the published
          run took between 24 and 31&nbsp;seconds.
        </Text>
        <br />
        <Text>
          In fairness to the providers that handled the complex DOM, we kept
          framer.com in the dataset and treated ApiFlash the same as every
          other&nbsp;API.
        </Text>
        <br />
        <Text>
          For context: without {APIFLASH_OUTLIER.host}, ApiFlash's average cold
          duration would drop from{' '}
          <span css={theme({ fontFamily: 'mono' })}>
            {APIFLASH_OUTLIER.average}
          </span>{' '}
          to{' '}
          <span css={theme({ fontFamily: 'mono' })}>
            {APIFLASH_OUTLIER.averageWithout}
          </span>
          , moving it from last place to{' '}
          <strong>{ordinal(APIFLASH_OUTLIER.rank)} in average latency</strong>{' '}
          (behind {NAME_LIST.format(APIFLASH_OUTLIER.fasterNames)}).
        </Text>
      </CalloutBox>
      <Text
        css={theme({
          fontSize: [0, 0, 1, 1],
          color: 'black60'
        })}
      >
        The complete testing data is{' '}
        <Link href='https://github.com/microlinkhq/screenshot-benchmark/tree/f49fd31be13bca306b6550aceed6e4d15e0182bc/runs/2026-03'>
          open source on GitHub
        </Link>
        . Last run: March,&nbsp;2026.
      </Text>
    </Flex>
  </Container>
)

const CompetitorComparison = () => {
  const micro = BENCHMARK_DATA.results.microlink
  const microAvg = micro.summary.avgColdDuration

  return (
    <Container
      as='section'
      css={theme({
        maxWidth: '100%',
        pt: [4, 4, 5, 5],
        pb: [4, 4, 5, 5]
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          maxWidth: layout.large,
          px: [4, 4, 4, 0],
          mx: 'auto',
          gap: [SPACE_24, SPACE_24, space[4], space[4]]
        })}
      >
        <Subhead
          css={theme({
            textAlign: 'left'
          })}
        >
          Screenshot API speed comparison
        </Subhead>

        <Text css={COMPARISON_SECTION_LABEL_CSS}>
          Average cold-start latency per provider
        </Text>
        <Box
          css={theme({
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            borderRadius: 4,
            border: `${borders[1]} ${colors.black10}`,
            bg: 'white'
          })}
        >
          <ComparisonTable>
            <thead>
              <tr>
                <th>Provider</th>
                <th>Avg Cold Duration</th>
                <th>versus.&nbsp;Microlink</th>
              </tr>
            </thead>
            <tbody>
              {SORTED_SERVICES.map((key, rank) => {
                const svc = BENCHMARK_DATA.results[key]
                const avg = svc.summary.avgColdDuration
                const delta = avg - microAvg
                const pctSlower =
                  microAvg > 0 ? ((delta / microAvg) * 100).toFixed(0) : 0
                const isMicrolink = key === 'microlink'
                const isRunnerUp = rank === 1

                const nameColor = isMicrolink
                  ? colors.green7
                  : isRunnerUp
                    ? colors.orange7
                    : colors.black
                const timeColor = isMicrolink
                  ? colors.green7
                  : isRunnerUp
                    ? colors.orange7
                    : undefined

                return (
                  <tr key={key}>
                    <td>
                      <ProviderNameWithTag>
                        <span
                          css={theme({
                            fontWeight:
                              isMicrolink || isRunnerUp ? 'bold' : 'normal',
                            color: nameColor
                          })}
                        >
                          {svc.name}
                        </span>
                      </ProviderNameWithTag>
                    </td>
                    <td
                      css={theme({
                        fontWeight: isMicrolink ? 'bold' : 'normal',
                        color: timeColor
                      })}
                    >
                      {formatMsDecimal(avg)}&thinsp;ms
                    </td>
                    <td
                      css={theme({
                        color: isMicrolink ? colors.green7 : colors.black
                      })}
                    >
                      {isMicrolink ? '—' : `+${pctSlower}% slower`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </ComparisonTable>
        </Box>

        <Text css={COMPARISON_SECTION_LABEL_CSS}>
          Cold-start latency breakdown by URL
        </Text>
        <Box
          css={theme({
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            borderRadius: 4,
            border: `${borders[1]} ${colors.black10}`,
            bg: 'white',
            display: ['none', 'none', 'block']
          })}
        >
          <PerUrlTable>
            <thead>
              <tr>
                <th css={theme({ textAlign: 'left' })}>URL</th>
                {SORTED_SERVICES.map(key => (
                  <th
                    key={key}
                    css={theme({
                      color: key === 'microlink' ? colors.green7 : colors.black
                    })}
                  >
                    {BENCHMARK_DATA.results[key].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BENCHMARK_DATA.testUrls.map(({ url }) => {
                const times = SORTED_SERVICES.map(
                  key =>
                    BENCHMARK_DATA.results[key].perUrl.find(p => p.url === url)
                      ?.coldDuration || 0
                )
                const sorted = [...times].sort((a, b) => a - b)
                const minTime = sorted[0]
                const secondMin = sorted[1]
                const maxTime = sorted[sorted.length - 1]

                return (
                  <tr key={url}>
                    <td>{extractDomain(url)}</td>
                    {SORTED_SERVICES.map((key, i) => {
                      const isMin = times[i] === minTime
                      const isSecond = !isMin && times[i] === secondMin
                      const isMax = times[i] === maxTime
                      return (
                        <td key={key}>
                          {isMin
                            ? (
                              <CellHighlight>{formatMs(times[i])}</CellHighlight>
                              )
                            : isMax
                              ? (
                                <CellLoser>{formatMs(times[i])}</CellLoser>
                                )
                              : isSecond
                                ? (
                                  <CellRunnerUp>{formatMs(times[i])}</CellRunnerUp>
                                  )
                                : (
                                    formatMs(times[i])
                                  )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
              {(() => {
                const totals = SORTED_SERVICES.map(
                  key => BENCHMARK_DATA.results[key].summary.totalColdDuration
                )
                const minTotal = Math.min(...totals)
                const maxTotal = Math.max(...totals)

                return (
                  <tr>
                    <td
                      css={theme({
                        fontWeight: 'bold',
                        color: 'black',
                        borderTop: `${borders[1]} ${colors.black10}`
                      })}
                    >
                      Total
                    </td>
                    {SORTED_SERVICES.map((key, i) => {
                      const isMin = totals[i] === minTotal
                      const isMax = totals[i] === maxTotal
                      return (
                        <td
                          key={key}
                          css={theme({
                            fontWeight: 'bold',
                            borderTop: `${borders[1]} ${colors.black10}`,
                            color: isMin
                              ? colors.green7
                              : isMax
                                ? colors.red8
                                : colors.black
                          })}
                        >
                          {(totals[i] / 1000).toFixed(1)}&thinsp;s
                        </td>
                      )
                    })}
                  </tr>
                )
              })()}
            </tbody>
          </PerUrlTable>
        </Box>

        <MobileCards>
          {BENCHMARK_DATA.testUrls.map(({ url }) => {
            const times = SORTED_SERVICES.map(
              key =>
                BENCHMARK_DATA.results[key].perUrl.find(p => p.url === url)
                  ?.coldDuration || 0
            )
            const sorted = [...times].sort((a, b) => a - b)
            const minTime = sorted[0]
            const secondMin = sorted[1]
            const maxTime = sorted[sorted.length - 1]

            return (
              <MobileCard key={url}>
                <MobileCardHeader>{extractDomain(url)}</MobileCardHeader>
                {SORTED_SERVICES.map((key, i) => {
                  const isMin = times[i] === minTime
                  const isSecond = !isMin && times[i] === secondMin
                  const isMax = times[i] === maxTime
                  return (
                    <MobileCardRow key={key}>
                      <MobileCardName>
                        {BENCHMARK_DATA.results[key].name}
                      </MobileCardName>
                      <MobileCardTime
                        $highlight={isMin || isMax || isSecond}
                        $isMin={isMin}
                        $isMax={isMax}
                        $isSecond={isSecond}
                      >
                        {formatMs(times[i])}&thinsp;ms
                      </MobileCardTime>
                    </MobileCardRow>
                  )
                })}
              </MobileCard>
            )
          })}
          {(() => {
            const totals = SORTED_SERVICES.map(
              key => BENCHMARK_DATA.results[key].summary.totalColdDuration
            )
            const minTotal = Math.min(...totals)
            const maxTotal = Math.max(...totals)

            return (
              <MobileCard>
                <MobileCardHeader css={theme({ fontWeight: 'bold' })}>
                  Total
                </MobileCardHeader>
                {SORTED_SERVICES.map((key, i) => {
                  const isMin = totals[i] === minTotal
                  const isMax = totals[i] === maxTotal
                  return (
                    <MobileCardRow key={key}>
                      <MobileCardName>
                        {BENCHMARK_DATA.results[key].name}
                      </MobileCardName>
                      <MobileCardTime
                        $highlight={isMin || isMax}
                        $isMin={isMin}
                        $isMax={isMax}
                      >
                        {(totals[i] / 1000).toFixed(1)}&thinsp;s
                      </MobileCardTime>
                    </MobileCardRow>
                  )
                })}
              </MobileCard>
            )
          })()}
        </MobileCards>

        <Flex
          css={[
            theme({
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              fontFamily: 'mono',
              fontSize: 0,
              color: 'black'
            }),
            {
              gap: SPACE_14,
              marginTop: NEGATIVE_SPACE_12
            }
          ]}
        >
          <Flex css={[theme({ alignItems: 'center' }), { gap: SPACE_6 }]}>
            <span
              css={[
                theme({ borderRadius: 1, bg: 'green7', flexShrink: 0 }),
                { width: SPACE_10, height: SPACE_10 }
              ]}
            />
            <span css={theme({ mt: OFFSET_3 })}>Fastest</span>
          </Flex>
          <Flex css={[theme({ alignItems: 'center' }), { gap: SPACE_6 }]}>
            <span
              css={[
                theme({ borderRadius: 1, bg: 'orange7', flexShrink: 0 }),
                { width: SPACE_10, height: SPACE_10 }
              ]}
            />
            <span css={theme({ mt: OFFSET_3 })}>2nd fastest</span>
          </Flex>
          <Flex css={[theme({ alignItems: 'center' }), { gap: SPACE_6 }]}>
            <span
              css={[
                theme({ borderRadius: 1, bg: 'red8', flexShrink: 0 }),
                { width: SPACE_10, height: SPACE_10 }
              ]}
            />
            <span css={theme({ mt: OFFSET_3 })}>Slowest</span>
          </Flex>
          <span
            css={[
              theme({ color: 'black' }),
              {
                [`@media (max-width: ${BREAKPOINT_MEDIUM_MAX})`]: {
                  display: 'none'
                }
              }
            ]}
          >
            ·
          </span>
          <span
            css={[
              theme({ mt: OFFSET_3 }),
              {
                [`@media (max-width: ${BREAKPOINT_MEDIUM_MAX})`]: {
                  display: 'none'
                }
              }
            ]}
          >
            Times in milliseconds (ms), totals in seconds&nbsp;(s)
          </span>
        </Flex>

        <Flex
          css={theme({
            flexDirection: 'column',
            gap: [4, 4, 5, 5]
          })}
        >
          <Box>
            <Subhead
              forwardedAs='h2'
              css={theme({
                color: 'black',
                textAlign: 'left',
                mt: [4, 4, 5, 5],
                mb: [2, 2, 3, 3]
              })}
            >
              Provider-by-provider performance breakdown
            </Subhead>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3
              })}
            >
              Below is a provider-by-provider breakdown of speed, latency,
              response time, and overall performance. Each comparison uses the
              same 7-URL test suite so the numbers are directly&nbsp;comparable.
            </Text>
          </Box>
          <Box>
            <Subhead
              forwardedAs='h3'
              css={theme({
                fontSize: SUBSECTION_TITLE_FONT_SIZE,
                color: 'black',
                textAlign: 'left',
                mb: [2, 2, 3, 3]
              })}
            >
              vs Urlbox
            </Subhead>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3
              })}
            >
              When evaluating a Urlbox alternative, cold-start latency is a
              primary concern. In our tests, Urlbox averaged{' '}
              <strong css={theme({ fontFamily: 'mono' })}>
                {formatMsDecimal(
                  BENCHMARK_DATA.results.urlbox.summary.avgColdDuration
                )}
                &thinsp;ms
              </strong>{' '}
              per request. Microlink processed the same suite at an average of{' '}
              <strong css={theme({ fontFamily: 'mono', color: 'green7' })}>
                {formatMsDecimal(microAvg)}&thinsp;ms
              </strong>
              , making it roughly 44% faster overall. The performance gap is
              most noticeable on heavy DOMs; for instance, on vercel.com, Urlbox
              took nearly 15&nbsp;seconds to resolve and capture, whereas
              Microlink completed the task in 6.3&nbsp;seconds.
            </Text>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3,
                pt: 3
              })}
            >
              <Link href='/alternative/urlbox'>
                vs Urlbox in detail&nbsp;&rarr;
              </Link>
            </Text>
          </Box>

          <Box>
            <Subhead
              forwardedAs='h3'
              css={theme({
                fontSize: SUBSECTION_TITLE_FONT_SIZE,
                color: 'black',
                textAlign: 'left',
                mb: [2, 2, 3, 3]
              })}
            >
              vs ApiFlash
            </Subhead>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3
              })}
            >
              ApiFlash demonstrated significant variance depending on the target
              URL. While it handled lightweight pages like example.com
              reasonably well (
              <span css={theme({ fontFamily: 'mono' })}>
                {formatMs(
                  BENCHMARK_DATA.results.apiflash.perUrl.find(
                    p => p.url === 'https://example.com'
                  )?.coldDuration || 0
                )}
                &thinsp;ms
              </span>
              ), it struggled with complex SPAs, resulting in the highest
              average cold duration in our test at{' '}
              <strong css={theme({ fontFamily: 'mono' })}>
                {formatMsDecimal(
                  BENCHMARK_DATA.results.apiflash.summary.avgColdDuration
                )}
                &thinsp;ms
              </strong>
              . On framer.com, ApiFlash took over 27&nbsp;seconds to return a
              payload. For developers seeking an ApiFlash alternative for
              latency-sensitive workloads, Microlink offers a much tighter
              performance baseline, handling the same URL in 6.2&nbsp;seconds.
            </Text>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3,
                pt: 3
              })}
            >
              <Link href='/alternative/apiflash'>
                vs ApiFlash in detail&nbsp;&rarr;
              </Link>
            </Text>
          </Box>

          <Box>
            <Subhead
              forwardedAs='h3'
              css={theme({
                fontSize: SUBSECTION_TITLE_FONT_SIZE,
                color: 'black',
                textAlign: 'left',
                mb: [2, 2, 3, 3]
              })}
            >
              vs ScreenshotAPI &amp; Screenshot&nbsp;Machine
            </Subhead>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3
              })}
            >
              ScreenshotAPI (
              <span css={theme({ fontFamily: 'mono' })}>
                {formatMsDecimal(
                  BENCHMARK_DATA.results.screenshotapi.summary.avgColdDuration
                )}
                &thinsp;ms avg
              </span>
              ) and Screenshot&nbsp;Machine (
              <span css={theme({ fontFamily: 'mono' })}>
                {formatMsDecimal(
                  BENCHMARK_DATA.results.screenshotmachine.summary
                    .avgColdDuration
                )}
                &thinsp;ms avg
              </span>
              ) performed consistently, placing them in the middle of the pack.
              Both services handle standard web pages well, but still lag behind
              Microlink's optimized{' '}
              <Link href='/blog/browser-automation'>
                browser infrastructure
              </Link>
              . Microlink outperformed both services by roughly{' '}
              {percentFaster(
                BENCHMARK_DATA.results.screenshotapi.summary.avgColdDuration,
                microAvg
              )}
              –
              {percentFaster(
                BENCHMARK_DATA.results.screenshotmachine.summary
                  .avgColdDuration,
                microAvg
              )}
              % on average, though each of them was faster on one&nbsp;URL.
            </Text>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3,
                pt: 3
              })}
            >
              <Link href='/alternative/screenshotapi'>
                vs ScreenshotAPI in detail&nbsp;&rarr;
              </Link>
              <Box as='span' css={theme({ display: 'block', pt: 2 })} />
              <Link href='/alternative/screenshotmachine'>
                vs Screenshot Machine in detail&nbsp;&rarr;
              </Link>
            </Text>
          </Box>

          <Box>
            <Subhead
              forwardedAs='h3'
              css={theme({
                fontSize: SUBSECTION_TITLE_FONT_SIZE,
                color: 'black',
                textAlign: 'left',
                mb: [2, 2, 3, 3]
              })}
            >
              vs ScreenshotOne
            </Subhead>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3
              })}
            >
              ScreenshotOne averaged{' '}
              <strong css={theme({ fontFamily: 'mono' })}>
                {formatMsDecimal(
                  BENCHMARK_DATA.results.screenshotone.summary.avgColdDuration
                )}
                &thinsp;ms
              </strong>{' '}
              across the test suite. Interestingly, when capturing its own
              domain (screenshotone.com), it required over 12&nbsp;seconds to
              resolve the request. Microlink handled the same domain in
              5.4&nbsp;seconds. For teams already utilizing ScreenshotOne,
              switching to Microlink provides the same{' '}
              <Link href='/blog/what-is-a-headless-browser'>
                headless browser capabilities
              </Link>{' '}
              while cutting the average response time nearly in&nbsp;half.
            </Text>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: 'black',
                lineHeight: 3,
                pt: 3
              })}
            >
              <Link href='/alternative/screenshotone'>
                vs ScreenshotOne in detail&nbsp;&rarr;
              </Link>
            </Text>
          </Box>
        </Flex>
      </Flex>
    </Container>
  )
}

const WhyLatencyMatters = () => (
  <Container
    as='section'
    css={theme({
      maxWidth: '100%',
      bg: 'white',
      py: [4, 4, 5, 5]
    })}
  >
    <Flex
      css={theme({
        flexDirection: 'column',
        maxWidth: layout.large,
        px: [4, 4, 4, 0],
        mx: 'auto',
        gap: [3, 3, 4, 4]
      })}
    >
      <Subhead
        css={theme({
          color: 'black',
          textAlign: 'left'
        })}
      >
        Why latency matters for AI agents &amp; Puppeteer alternatives
      </Subhead>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        When you transition from managing your own headless browser
        infrastructure (like <Link href='https://pptr.dev/'>Puppeteer</Link> or{' '}
        <Link href='https://playwright.dev/'>Playwright</Link>) to outsourcing
        it to a managed API, you introduce a network hop into your critical
        path. If your provider is slow, every downstream system inherits
        that&nbsp;latency.
      </Text>
      <Subhead
        forwardedAs='h3'
        css={theme({
          fontSize: SUBSECTION_TITLE_FONT_SIZE,
          color: 'black',
          textAlign: 'left',
          mt: [2, 2, 3, 3]
        })}
      >
        The "observe" phase in agentic workflows
      </Subhead>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        For multimodal AI agents and LLMs, browser latency compounds
        exponentially. Modern agents rely on both structured DOM extraction and{' '}
        <Link href='/docs/guides/screenshot/embedding'>visual grounding</Link>{' '}
        (screenshots) to observe web state and make decisions. When a single
        page capture takes 10–15&nbsp;seconds, a multi-step reasoning loop
        quickly stalls&nbsp;out.
      </Text>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        <Link href='/screenshot'>Microlink</Link> is built to keep this cycle as
        tight as physically possible. With an API key, a managed{' '}
        <Link href='/docs/api/parameters/proxy'>proxy</Link> retries page HTML
        hit by{' '}
        <Link href='/blog/antibot-detection-at-scale'>anti-bot blocking</Link>{' '}
        (403s, CAPTCHAs) automatically; for screenshots, set{' '}
        <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>.
        This gets your agents reliable access to target URLs without you having
        to maintain complex, failing proxy&nbsp;pools.
      </Text>
      <Subhead
        forwardedAs='h3'
        css={theme({
          fontSize: SUBSECTION_TITLE_FONT_SIZE,
          color: 'black',
          textAlign: 'left',
          mt: [2, 2, 3, 3]
        })}
      >
        Reducing architectural overhead
      </Subhead>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        Even a highly optimized{' '}
        <Link href='/blog/what-is-a-headless-browser'>Headless Chrome</Link>{' '}
        boot and SPA render takes 3–4&nbsp;seconds. Because browser automation
        is inherently heavy, your infrastructure provider shouldn't add
        unnecessary network or routing overhead.
      </Text>
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 3
        })}
      >
        When cold starts consistently stretch beyond 8&nbsp;seconds, you are
        forced to abandon synchronous code. Developers have to over-engineer
        workarounds: webhook callbacks, background job queues (Redis/Celery),
        and aggressive retry logic to handle timeouts. By minimizing cold-start
        latency, <Link href='/'>Microlink</Link> keeps response times within
        manageable synchronous limits, simplifying your
        system&nbsp;architecture.
      </Text>
    </Flex>
  </Container>
)

const CalloutBox = styled('blockquote')`
  ${theme({
    fontSize: 0,
    position: 'relative',
    m: 0,
    p: [3, 3, 4, 4],
    bg: 'white',
    borderRadius: 4,
    border: 1,
    borderColor: 'yellow6'
  })};

  div {
    ${theme({ fontSize: 0, color: 'black80' })}
  }
`

const FAQ_ITEMS = [
  {
    question: 'What is the fastest screenshot API in 2026?',
    answer: (
      <>
        <div>
          Based on our own open-source benchmark of {FIELD.urls} real-world URLs
          with zero caching, <Link href='/screenshot'>Microlink</Link> had the
          lowest average cold-start latency: {FIELD.microlinkAverage}. The next
          closest provider averaged {FIELD.runnerUp.average}, so Microlink took{' '}
          {FIELD.runnerUp.percentFaster}–{FIELD.slowest.percentFaster}% less
          time on average than every other API tested. For price and features,
          see{' '}
          <Link href='/blog/best-screenshot-apis'>
            the best screenshot APIs in 2026
          </Link>
          .
        </div>
      </>
    ),
    text: `Based on our own open-source benchmark of ${FIELD.urls} real-world URLs with zero caching, Microlink had the lowest average cold-start latency: ${FIELD.microlinkAverage}. The next closest provider averaged ${FIELD.runnerUp.average}, so Microlink took ${FIELD.runnerUp.percentFaster}\u2013${FIELD.slowest.percentFaster}% less time on average than every other API tested. For price and features, see the best screenshot APIs in 2026.`
  },
  {
    question: 'What is cold-start latency?',
    answer: (
      <>
        <div>
          Cold-start latency is the time from sending an HTTP request to the
          response headers, with no warm{' '}
          <Link href='/docs/guides/screenshot/caching-and-performance'>
            caches
          </Link>{' '}
          in front of it. It includes the provider's render and capture, but not
          the image&nbsp;download.
        </div>
        <div>
          This metric matters because it determines whether your system can
          handle screenshots synchronously or needs complex async workarounds
          like webhook callbacks and job&nbsp;queues.
        </div>
      </>
    ),
    text: 'Cold-start latency is the time from sending an HTTP request to the response headers, with no warm caches in front of it. It includes the provider’s render and capture, but not the image download. This metric matters because it determines whether your system can handle screenshots synchronously or needs complex async workarounds like webhook callbacks and job queues.'
  },
  {
    question: 'Is there a free screenshot API?',
    answer: (
      <>
        <div>
          Yes. Sign up for a free API key: {FREE_PLAN_REQUESTS_PER_DAY}{' '}
          screenshot requests per day, no credit card. It includes adblock,
          cookie banner removal, metadata extraction, automatic proxy
          resolution, and{' '}
          <Link href='/docs/guides/screenshot/browser-settings'>
            full browser control
          </Link>
          .
        </div>
        <div>
          For production workloads, the{' '}
          <Link href='/pricing'>{DEFAULT_PLAN.name} plan</Link>{' '}
          {`is ${STARTING_PRICE_EUR}/month for ${ENTRY_VOLUME} requests with automatic`}{' '}
          <Link href='/docs/api/parameters/proxy'>proxy resolution</Link> and
          antibot&nbsp;protection.
        </div>
      </>
    ),
    text: `Yes. Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY} screenshot requests per day, no credit card. It includes adblock, cookie banner removal, metadata extraction, automatic proxy resolution, and full browser control. For production workloads, the ${DEFAULT_PLAN.name} plan is ${STARTING_PRICE_EUR}/month for ${ENTRY_VOLUME} requests with automatic proxy resolution and antibot protection.`
  },
  {
    question: 'What is a screenshot API?',
    answer: (
      <>
        <div>
          A screenshot API is a managed service that captures visual snapshots
          of web pages by running a{' '}
          <Link href='/blog/what-is-a-headless-browser'>headless browser</Link>{' '}
          (typically Chrome) in the cloud. Instead of maintaining your own{' '}
          <Link href='https://pptr.dev/'>Puppeteer</Link> or{' '}
          <Link href='https://playwright.dev/'>Playwright</Link> infrastructure,
          you send an HTTP request with a URL and receive a rendered image.
        </div>
        <div>
          Screenshot APIs handle browser lifecycle, rendering,{' '}
          <Link href='/blog/edge-cdn'>caching</Link>, scaling, and anti-bot
          mitigation so developers can focus on their product.{' '}
          <Link href='/docs/guides/screenshot'>See how it works</Link>.
        </div>
      </>
    ),
    text: 'A screenshot API is a managed service that captures visual snapshots of web pages by running a headless browser (typically Chrome) in the cloud. Instead of maintaining your own Puppeteer or Playwright infrastructure, you send an HTTP request with a URL and receive a rendered image. Screenshot APIs handle browser lifecycle, rendering, scaling, and anti-bot mitigation so developers can focus on their product.'
  },
  {
    question: 'Can I try the screenshot API without signing up?',
    answer: (
      <>
        <div>
          Yes. The{' '}
          <Link href='/tools/website-screenshot'>screenshot playground</Link>{' '}
          lets you capture any URL directly from the browser. No API key, no
          account, no setup. Configure viewport, format, full-page mode, and
          device emulation, then preview the result&nbsp;instantly.
        </div>
        <div>
          If you need specific workflows like mobile device emulation, scrolling
          animations, or bulk URL processing, you can test them all for free on
          our <Link href='/tools'>developer tools page</Link>.
        </div>
      </>
    ),
    text: 'Yes. The screenshot playground lets you capture any URL directly from the browser. No API key, no account, no setup. Configure viewport, format, full-page mode, and device emulation, then preview the result instantly. If you need specific workflows like mobile device emulation, scrolling animations, or bulk URL processing, you can test them all for free on our developer tools page.'
  },
  {
    question: 'Can I use a screenshot API for AI agents?',
    answer: (
      <>
        <div>
          Yes, and speed is critical for this use case. AI agents rely on
          screenshots for visual grounding during multi-step reasoning loops.
          When a single capture takes 10-15&nbsp;seconds, the entire agent
          workflow stalls.
        </div>
        <div>
          Microlink is built to be the eyes of AI agents: sub-5-second cold
          starts, a proxy in one of {PROXY_LOCATION_COUNTRIES} countries when
          you set{' '}
          <Link href='/docs/api/parameters/proxy/location'>proxy.location</Link>
          , and <Link href='/metadata'>structured DOM extraction</Link>{' '}
          alongside visual&nbsp;capture.
        </div>
      </>
    ),
    text: `Yes, and speed is critical for this use case. AI agents rely on screenshots for visual grounding during multi-step reasoning loops. When a single capture takes 10\u201315 seconds, the entire agent workflow stalls. Microlink is built to be the eyes of AI agents: sub-5-second cold starts, a proxy in one of ${PROXY_LOCATION_COUNTRIES} countries when you set proxy.location, and structured DOM extraction alongside visual capture.`
  },
  {
    question: 'Is Microlink open source?',
    answer: (
      <>
        <div>
          Yes. Microlink is powered by{' '}
          <Link href='https://github.com/microlinkhq/browserless'>
            browserless
          </Link>
          , an open-source headless Chrome/Chromium driver built on top of
          Puppeteer. The entire stack is available on GitHub under the
          microlinkhq organization.
        </div>
        <div>
          You can self-host it for full control, or use the{' '}
          <Link href='/pricing'>managed API</Link> to skip infrastructure work
          and get automatic scaling, managed proxies, and global
          edge&nbsp;deployment.
        </div>
      </>
    ),
    text: 'Yes. Microlink is powered by browserless, an open-source headless Chrome/Chromium driver built on top of Puppeteer. The entire stack is available on GitHub under the microlinkhq organization. You can self-host it for full control, or use the managed API to skip infrastructure work and get automatic scaling, managed proxies, and global edge deployment.'
  },
  {
    question: 'How was this benchmark conducted?',
    answer: (
      <>
        <div>
          We tested 6 screenshot API providers against 7 real-world URLs using
          true cold starts (no caching). All six APIs ran in parallel, each
          working through the URLs in the same order.
        </div>
        <div>
          The benchmark ran 10 times over about two and a half hours. Captures
          that did not return a readable image (three ScreenshotAPI captures)
          were excluded, then the slowest remaining capture for each API and URL
          was dropped and the rest averaged. The full testing architecture is{' '}
          <Link href='https://github.com/microlinkhq/screenshot-benchmark'>
            open source on GitHub
          </Link>
          .
        </div>
      </>
    ),
    text: 'We tested 6 screenshot API providers against 7 real-world URLs using true cold starts (no caching). All six APIs ran in parallel, each working through the URLs in the same order. The benchmark ran 10 times over about two and a half hours. Captures that did not return a readable image (three ScreenshotAPI captures) were excluded, then the slowest remaining capture for each API and URL was dropped and the rest averaged. The full testing architecture is open source on GitHub.'
  }
]

const Faq = () => (
  <FaqComponent
    title='Frequently Asked Questions'
    questions={FAQ_ITEMS}
    css={theme({ bg: 'pinky', maxWidth: '100%', py: [4, 4, 5, 5] })}
  />
)

const BottomCta = () => {
  const breakpoint = useBreakpoint()
  return (
    <Container
      as='section'
      css={theme({
        alignItems: 'center',
        maxWidth: '100%',
        bg: 'white',
        pt: [4, 4, 5, 5],
        pb: [5, 5, 6, 6]
      })}
    >
      <Flex
        css={theme({
          width: ['100%', '100%', layout.small, layout.small],
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: layout.normal,
          px: [2, 2, 4, 0],
          mx: 'auto'
        })}
      >
        <Subhead
          css={theme({
            textAlign: 'center'
          })}
        >
          Ship <span css='color: #fa5252;'>faster</span> screenshots
        </Subhead>
        <Caption
          forwardedAs='div'
          css={theme({
            pt: [3, 3, 4, 4],
            maxWidth: [
              layout.small,
              layout.small,
              layout.normal,
              layout.normal
            ],
            textAlign: 'center'
          })}
        >
          Free API key with {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests/day, no
          credit card. Start capturing screenshots at the speed your
          users&nbsp;deserve.
        </Caption>
        <Flex
          css={[
            theme({
              pt: [4, 4, 5, 5],
              width: '100%',
              px: [2, 3, 0, 0]
            }),
            {
              '& > div, & > div > div:first-child': {
                width: '100%'
              }
            }
          ]}
        >
          <MultiCodeEditorInteractive
            height={breakpoint === 0 ? 250 : 180}
            mqlCode={{
              url: 'https://www.apple.com',
              screenshot: true,
              embed: 'screenshot'
            }}
          />
        </Flex>
        <Flex
          css={theme({
            pt: [3, 3, 4, 4],
            gap: [3, 3, 4, 4],
            flexDirection: ['column', 'column', 'row', 'row'],
            alignItems: 'center'
          })}
        >
          <SignupLink
            component={Link}
            cta='benchmarks-screenshot-api:try-it'
            css={theme({ fontSize: CTA_LINK_FONT_SIZE })}
          >
            Get your free API key
          </SignupLink>
          <Box css={theme({ fontSize: [2, 2, 3, 3] })}>
            <Link href='/docs/guides/screenshot'>Read the guide</Link>
          </Box>
        </Flex>
        <Flex
          css={theme({
            pt: [4, 4, 5, 5],
            gap: [3, 3, 4, 4],
            flexWrap: 'wrap',
            justifyContent: 'center'
          })}
        >
          {[
            'Free API key',
            `${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests/day`,
            'No credit card'
          ].map(label => (
            <Flex
              key={label}
              css={theme({
                alignItems: 'center',
                gap: 1,
                color: 'black',
                fontSize: [0, 0, 1, 1]
              })}
            >
              <CheckIcon size={16} color={colors.close} />
              <Text as='span'>{label}</Text>
            </Flex>
          ))}
        </Flex>
      </Flex>
    </Container>
  )
}

export const Head = () => (
  <Meta
    title='Fastest Screenshot API: 2026 Speed Benchmark & Comparison'
    description='See the cold-start latency benchmark across 6 screenshot API providers (Microlink, Urlbox, ApiFlash, etc.) tested against 7 real-world URLs.'
    schemaType='Article'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        '@id': 'https://microlink.io/benchmarks/screenshot-api',
        headline: 'Fastest Screenshot API: 2026 Speed Benchmark & Comparison',
        description:
          'Independent performance benchmark comparing 6 screenshot API providers on cold-start latency across 7 real-world URLs.',
        url: 'https://microlink.io/benchmarks/screenshot-api',
        datePublished: '2026-03-10',
        dateModified: '2026-03-10',
        author: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        publisher: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        about: [
          {
            '@type': 'Thing',
            name: 'Screenshot API',
            sameAs: 'https://en.wikipedia.org/wiki/Screenshot'
          },
          {
            '@type': 'Thing',
            name: 'Web Performance',
            sameAs: 'https://en.wikipedia.org/wiki/Web_performance'
          }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map(({ question, text }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {
            '@type': 'Answer',
            text
          }
        }))
      }
    ]}
  />
)

const ScreenshotApiBenchmarkPage = () => (
  <Layout css={theme({ mt: 0 })}>
    <Hero />
    <CompetitorComparison />
    <Methodology />
    <WhyLatencyMatters />
    <BottomCta />
    <Faq />
    {/* <StickyFooterCta /> */}
  </Layout>
)

export default ScreenshotApiBenchmarkPage
