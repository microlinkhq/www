import React from 'react'
import styled from 'styled-components'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import LineBreak from 'components/elements/LineBreak'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import { OPTIONS } from './content'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import Caption from 'components/patterns/Caption/Caption'
import Subhead from 'components/elements/Subhead'

const OptionsTable = styled('table')`
  ${theme({
    width: '100%',
    fontFamily: 'sans',
    fontSize: [0, 0, 1, 1],
    color: 'black80',
    textAlign: 'left'
  })};
  border-collapse: collapse;

  th,
  td {
    ${theme({
      py: 3,
      pr: 3,
      borderBottom: 1,
      borderBottomColor: 'black05',
      verticalAlign: 'top'
    })};
  }

  thead th {
    ${theme({ color: 'black60', fontWeight: 'bold', fontSize: 0 })};
  }

  code {
    ${theme({ fontFamily: 'mono', color: 'black', fontSize: 0 })};
  }
`

export const Options = () => (
  <Container
    as='section'
    id='options'
    css={theme({
      alignItems: 'center',
      width: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 5, 5]
    })}
  >
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        maxWidth: layout.normal,
        mx: 'auto',
        gap: 3
      })}
    >
      <Subhead css={theme({ textAlign: 'center' })}>
        HTML to Markdown,
        <LineBreak />
        <span css={theme({ color: 'orange7' })}>without the noise.</span>
      </Subhead>
      <Caption forwardedAs='p' css={theme({ textAlign: 'center' })}>
        Each option is one query parameter. Setting any of them also turns the
        conversion on.
      </Caption>
      <Flex css={theme({ width: '100%', pt: [3, 3, 4, 4], overflowX: 'auto' })}>
        <OptionsTable>
          <caption css={visuallyHiddenCss}>Markdown conversion options</caption>
          <thead>
            <tr>
              <th scope='col'>Parameter</th>
              <th scope='col'>What it does</th>
            </tr>
          </thead>
          <tbody>
            {OPTIONS.map(({ name, example, description }) => (
              <tr key={name}>
                <th scope='row'>
                  <code>
                    markdown.
                    <wbr />
                    {name}
                    <wbr />={example}
                  </code>
                </th>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </OptionsTable>
      </Flex>
      <Text css={theme({ color: 'black70', textAlign: 'center', pt: 2 })}>
        Add <Link href='/docs/api/parameters/embed'>embed=markdown</Link> to get
        the Markdown itself as the response body. With metadata on, it opens
        with YAML frontmatter: title, description, author and date. With chunk
        on, the body is the list of chunks as JSON.
      </Text>
      <ArrowLink href='/docs/api/parameters/markdown'>
        See every option
      </ArrowLink>
    </Flex>
  </Container>
)
