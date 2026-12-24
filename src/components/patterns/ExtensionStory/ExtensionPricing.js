import { theme } from 'theme'
import React from 'react'

import { Link } from 'components/elements/Link'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { Eyebrow } from 'components/patterns/CustomerStory/chrome'
import {
  Section,
  SectionInner
} from 'components/patterns/CustomerStory/primitives'

import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { DEFAULT_PLAN } from 'helpers/pro-plans'

export const ExtensionPricing = ({
  extension: { accent, apiHref, category, unit },
  infrastructure,
  upgradeQuestion = 'Need serious volume?',
  spacing = { pt: 0 }
}) => (
  <Section css={theme(spacing)}>
    <SectionInner>
      <Eyebrow accent={accent} css={theme({ pb: 2, display: 'block' })}>
        Pricing
      </Eyebrow>
      <Subhead css={theme({ pb: [3, 3, 4, 4], textAlign: 'left' })}>
        Free to install, built to scale
      </Subhead>
      <Text as='p' css={theme({ pb: 3 })}>
        The extension is free and includes{' '}
        <b>
          {KEYLESS_REQUESTS_PER_DAY}
          {` ${unit} per day`}
        </b>
        {`. No account, no credit card. ${infrastructure}`}
      </Text>
      <Text as='p'>
        {`${upgradeQuestion} A`}{' '}
        <Link href={`${apiHref}#pricing`}>
          {`Microlink ${category} subscription`}
        </Link>{' '}
        unlocks <b>{`${DEFAULT_PLAN.reqsPerMonth} ${unit} per month`}</b>
        {` on the ${DEFAULT_PLAN.name} plan, and more on bigger plans.`} Paste
        your API key in the extension settings and it switches to your plan
        automatically.
      </Text>
    </SectionInner>
  </Section>
)
