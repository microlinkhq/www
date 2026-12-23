import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import { Eyebrow } from './chrome'
import { ACCENT } from './customers'
import { Figure, FigureImage, Section, SectionInner } from './primitives'
import { Testimonial } from './Testimonial'

const PROTOCOL = 'https://'

export const CustomerAbout = ({
  customer: { author, avatar, initials, name, role },
  website,
  image: { maxWidth: imageMaxWidth, ...image },
  title,
  quote,
  quoteMaxWidth = layout.normal,
  eyebrowSpacing = { pb: 3 },
  visitSpacing = { pt: 2, pb: [3, 3, 4, 4] },
  children
}) => (
  <Section css={theme({ pt: [3, 3, 4, 4], pb: 0 })}>
    <SectionInner>
      <Figure css={theme({ pt: 0, pb: 5 })}>
        <FigureImage
          {...image}
          loading='eager'
          decoding='async'
          css={theme({ maxWidth: imageMaxWidth })}
        />
      </Figure>
      <Eyebrow
        accent={ACCENT}
        css={theme({ ...eyebrowSpacing, display: 'block' })}
      >
        {`About ${name}`}
      </Eyebrow>
      <Subhead css={theme({ pb: [3, 3, 4, 4], textAlign: 'left' })}>
        {title}
      </Subhead>
      {children}
      <Box css={theme(visitSpacing)}>
        <Text
          as='a'
          href={website}
          target='_blank'
          rel='noopener'
          css={theme({
            color: ACCENT.text,
            fontWeight: 'bold',
            fontSize: [1, 2, 2, 2],
            textDecoration: 'underline'
          })}
        >
          {`Visit ${website.replace(PROTOCOL, '')}`}
        </Text>
      </Box>
      <Testimonial
        accent={ACCENT}
        maxWidth={quoteMaxWidth}
        quote={quote}
        author={author}
        role={role}
        company={name}
        initials={initials}
        avatar={avatar}
      />
    </SectionInner>
  </Section>
)
