export const faqGetters = import.meta.glob(
  [
    '/src/components/pages/home/faqs.js',
    '/src/components/pages/{markdown,pdf,screenshot}/product-information.js',
    '/src/components/pages/user-agents/UserAgentsFaq.js'
  ],
  { import: 'getFaqQuestions' }
)
