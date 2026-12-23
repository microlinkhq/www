export const ACCENT = {
  text: 'link',
  bgSoft: 'blue0',
  bgEdge: 'blue1',
  highlight: 'blue5'
}

export const CUSTOMERS_PATH = '/use-cases/customers'

export const customerPath = slug => `${CUSTOMERS_PATH}/${slug}`

export const CUSTOMERS_HUB = {
  name: 'Customer stories',
  title: 'Customer stories: teams building with Microlink',
  description:
    'Real teams running Microlink in production: link previews, screenshots, metadata and search behind products people use every day.',
  h1: 'How teams build with Microlink',
  intro:
    'One team per page. Each story shows the product they built, the Microlink API behind it, and what changed once it shipped.',
  cta: {
    headlinePrefix: 'Ready to ship',
    headlineAccent: 'your own story',
    body: 'Every team on this page started on the free API key with a single call. Pick a paid plan when you need more volume.',
    href: '/docs/api/getting-started/overview',
    label: 'Start with the Microlink API'
  }
}

export const CUSTOMERS = [
  {
    slug: 'mymahi',
    name: 'MyMahi',
    blurb: 'Rich link previews for Newsfeed posts.',
    icon: '/images/clients/mymahi-icon.png',
    category: 'Metadata API',
    quote:
      'Microlink.io is the engine behind our Newsfeed previews. It provides the metadata we need to keep our platform visual and engaging.',
    author: 'Stefan Charsley',
    role: 'CTO',
    avatar: '/images/clients/stefan-charsley.jpeg',
    initials: 'SC'
  },
  {
    slug: 'r-advertising',
    name: 'R-Advertising',
    blurb: 'Tinder-style swipe deck for sales prospecting.',
    icon: '/images/clients/r-advertising.com.png',
    category: 'Screenshot API',
    quote:
      "Microlink's screenshot API allowed us to create an engaging, swipe-based interface for our sales team to qualify prospects at a glance.",
    author: 'François Pacot',
    role: 'CEO',
    avatar: '/images/clients/francois-pacot.jpeg',
    initials: 'FP'
  },
  {
    slug: 'luckynote',
    name: 'Luckynote',
    blurb: "Rich link previews in a 'message yourself' note app.",
    icon: '/images/clients/luckynote-icon.png',
    category: 'Metadata API',
    quote:
      "Microlink turns messy URLs into beautiful previews instantly. It's the fastest way to add professional polish to our cross-platform app.",
    author: 'Uros Durdevic',
    role: 'Founder',
    avatar: '/images/clients/uros-durdevic.jpeg',
    initials: 'UD'
  },
  {
    slug: 'handinger',
    name: 'Handinger',
    blurb: 'AI agents with live Google search and Maps.',
    icon: '/images/clients/handinger-icon.png',
    category: 'Search API',
    quote:
      'We are using Microlink to power Handinger agents. Thanks to Microlink, our agents can search the web, use Google Maps, and more.',
    author: 'Pao Ramen',
    role: 'Founder',
    avatar: '/images/clients/pao-ramen.jpeg',
    initials: 'PR'
  },
  {
    slug: 'techtailors',
    name: 'TechTailors',
    blurb: 'Link previews on an agency site and its client builds.',
    icon: '/images/clients/techtailors-icon.png',
    category: 'Link Preview API',
    quote:
      "Microlink's link preview service is extremely helpful for boosting client engagement on our site and other client sites we design for.",
    author: 'Mac Goldman',
    role: 'Founder & CEO',
    avatar: '/images/clients/mac-goldman.jpeg',
    initials: 'MG'
  }
]

export const getCustomer = slug => CUSTOMERS.find(entry => entry.slug === slug)
