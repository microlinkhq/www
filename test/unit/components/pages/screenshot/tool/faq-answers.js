import { expect, test } from 'vitest'

import * as answers from '../../../../../../src/components/pages/screenshot/tool/faq-answers'
import toParagraphs from '../../../../../../src/components/patterns/Faq/to-paragraphs'

test.each(Object.entries(answers))(
  '%s splits into two FAQ paragraphs',
  (_, answer) => {
    expect(toParagraphs(answer)).toHaveLength(2)
  }
)
