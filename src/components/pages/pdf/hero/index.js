import React from 'react'
import { DemoBox } from 'components/patterns/BrowserHero/DemoBox'
import { HeroFrame } from 'components/patterns/BrowserHero/HeroFrame'
import { HeroIntro } from './intro'
import { PdfBrowser } from './pdf-browser'

export const Hero = function Hero ({ onRequestTiming }) {
  return (
    <HeroFrame intro={<HeroIntro />}>
      <DemoBox>
        <PdfBrowser onRequestTiming={onRequestTiming} />
      </DemoBox>
    </HeroFrame>
  )
}
