import { Package, Terminal } from 'lucide-react'

export const DEVELOPER_TOOLS = [
  {
    id: 'sdk',
    label: 'SDK',
    action: 'For Node.js and browsers',
    description: 'Use every Microlink product through one JavaScript API.',
    path: '/integrations/sdk',
    icon: Package
  },
  {
    id: 'cli',
    label: 'CLI',
    action: 'Run it in your terminal',
    description: 'Run the Microlink API from your terminal.',
    path: '/integrations/cli',
    icon: Terminal
  }
]
