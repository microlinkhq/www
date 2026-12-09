import { theme } from 'theme'
import React from 'react'

import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { withBrandLogos } from 'components/patterns/BrandName'

import { Eyebrow } from 'components/patterns/CustomerStory/chrome'
import {
  Figure,
  Section,
  SectionInner
} from 'components/patterns/CustomerStory/primitives'
import { sdkExample } from 'components/patterns/ExamplesSwitcher'

import { CodeBlock, RequestBlock } from './code-block'
import { inline } from './inline-links'
import { ParamsList } from './params-list'
import { ACCENT } from '../use-cases'

const sourceOf = step => (step.sdk ? sdkExample(step.sdk) : step.code)

const Step = ({ step }) =>
  step.request
    ? (
      <RequestBlock step={step.label} request={step.request} note={step.note} />
      )
    : (
      <CodeBlock
        step={step.label}
        language={step.language || 'js'}
        note={step.note}
      >
        {sourceOf(step)}
      </CodeBlock>
      )

export const HowSection = ({ how }) => (
  <Section id='how-it-works' css={theme({ scrollMarginTop: 4 })}>
    <SectionInner>
      <Eyebrow accent={ACCENT} css={theme({ pb: 2, display: 'block' })}>
        How it works
      </Eyebrow>
      <Subhead css={theme({ textAlign: 'left' })}>
        {withBrandLogos(how.title)}
      </Subhead>
      <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
        {inline(how.intro)}
      </Text>
      <Figure css={theme({ pb: 3 })}>
        <Flex
          css={theme({
            flexDirection: 'column',
            gap: [3, 3, 4, 4],
            alignItems: 'stretch'
          })}
        >
          {how.steps.map(step => (
            <Step key={step.label} step={step} />
          ))}
        </Flex>
      </Figure>
      {how.params && how.params.length > 0 && (
        <ParamsList params={how.params} />
      )}
      {how.outro && (
        <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
          {inline(how.outro)}
        </Text>
      )}
    </SectionInner>
  </Section>
)
