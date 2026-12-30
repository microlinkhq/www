import React from 'react'

import { Connector, Diagram, Node } from 'components/patterns/Diagram'

const STEP_Y = 108
const STEP_HEIGHT = 64
const MIDDLE = STEP_Y + STEP_HEIGHT / 2

export const CrawlFlowVisual = () => (
  <Diagram
    id='crawl-flow'
    viewBox='0 0 960 280'
    title='How a crawl works'
    description='You send one call. Microlink lists the pages of the site, sends your request to each one in the background, and gives you the results in one answer or in a webhook.'
  >
    <Connector x1={196} y1={MIDDLE} x2={272} y2={MIDDLE} label='LIST' />
    <Connector x1={448} y1={MIDDLE} x2={524} y2={MIDDLE} label='EACH' />
    <Connector
      d='M 700,132 H 724 Q 732,132 732,124 V 88 Q 732,80 740,80 H 764'
      label='READ'
      labelX={704}
      labelY={60}
    />
    <Connector
      d='M 700,148 H 724 Q 732,148 732,156 V 192 Q 732,200 740,200 H 764'
      label='POST'
      labelX={704}
      labelY={208}
    />
    <Node
      x={20}
      y={STEP_Y}
      width={176}
      height={STEP_HEIGHT}
      tone='input'
      name='One call'
    />
    <Node
      x={272}
      y={STEP_Y}
      width={176}
      height={STEP_HEIGHT}
      tone='backend'
      name='Pages of the site'
    />
    <Node
      x={524}
      y={STEP_Y}
      width={176}
      height={STEP_HEIGHT}
      tone='focal'
      name='Your request, on each'
    />
    <Node
      x={764}
      y={48}
      width={176}
      height={STEP_HEIGHT}
      tone='store'
      name='The same call'
    />
    <Node
      x={764}
      y={168}
      width={176}
      height={STEP_HEIGHT}
      tone='store'
      name='Your webhook'
    />
  </Diagram>
)
