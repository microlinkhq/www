import { space } from 'theme'
import React from 'react'

import Flex from 'components/elements/Flex'
import Spinner from 'components/elements/Spinner'

import { GenerateButton } from 'components/patterns/Tools/generate-button'
import { StickyGenerateWrapper } from 'components/patterns/Tools/layout'

export const GenerateBar = ({
  handleSubmit,
  isLoading,
  loadingLabel,
  children
}) => (
  <StickyGenerateWrapper css={{ textAlign: 'center', marginTop: '10px' }}>
    <GenerateButton type='button' onClick={handleSubmit} disabled={isLoading}>
      <Flex
        css={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: space[2]
        }}
      >
        {isLoading
          ? (
            <>
              <Spinner width='16px' height='14px' />
              {loadingLabel}
            </>
            )
          : (
              children
            )}
      </Flex>
    </GenerateButton>
  </StickyGenerateWrapper>
)
