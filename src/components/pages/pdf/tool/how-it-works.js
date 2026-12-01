import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

export const PdfHowItWorks = ({ title, steps, children }) => (
  <Container
    as='section'
    id='how-it-works'
    css={theme({
      alignItems: 'center',
      width: '100%',
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Subhead
      css={theme({
        pt: [3, 3, 4, 4],
        pb: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      {title}
    </Subhead>
    <Box
      css={theme({
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        pt: [3, 3, 4, 4],
        maxWidth: layout.normal,
        px: [3, 3, 0, 0],
        width: '100%'
      })}
    >
      {steps.map((step, index) => (
        <Flex
          key={step.title}
          css={theme({
            gap: 3,
            alignItems: 'stretch',
            pb: 0
          })}
        >
          <Flex
            css={{
              flexShrink: 0,
              flexDirection: 'column',
              alignItems: 'center',
              width: '24px'
            }}
          >
            <Text
              css={theme({
                fontWeight: 'bold',
                fontSize: '16px',
                color: 'black30',
                fontFamily: 'mono',
                lineHeight: 0,
                mt: '1px'
              })}
            >
              {`0${index + 1}`}
            </Text>
            {index < steps.length - 1 && (
              <Box
                css={theme({
                  flex: 1,
                  width: '1px',
                  bg: 'black10',
                  mt: 2,
                  mb: 2
                })}
              />
            )}
          </Flex>
          <Box
            css={theme({
              flex: 1,
              minWidth: 0,
              pb: 4
            })}
          >
            <Text
              as='h3'
              css={theme({
                fontWeight: 'bold',
                fontSize: '18px',
                color: 'black',
                lineHeight: 0,
                m: 0
              })}
            >
              {step.title}
            </Text>
            <Text
              css={theme({
                fontSize: 1,
                color: 'black80',
                lineHeight: 2,
                pt: 2
              })}
            >
              {step.description}
            </Text>
          </Box>
        </Flex>
      ))}
    </Box>
    {children}
  </Container>
)
