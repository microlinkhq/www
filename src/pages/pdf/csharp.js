import React from 'react'

import PdfLang, { LangHead } from 'components/pages/pdf/lang'
import csharp from 'components/pages/pdf/lang/config/csharp'

const PdfCsharp = () => <PdfLang config={csharp} />

export const Head = () => <LangHead config={csharp} />

export default PdfCsharp
