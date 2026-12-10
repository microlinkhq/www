import {
  Activity,
  CalendarDays,
  Code,
  Diff,
  GitPullRequest,
  Globe,
  Grid3x3,
  Layers,
  Link,
  Monitor,
  Package,
  PencilRuler,
  Play,
  RefreshCw,
  Search,
  Terminal,
  Waypoints,
  CloudUpload,
  Zap
} from 'lucide-react'
import { siKubernetes } from 'simple-icons'
import React from 'react'

import { Bot } from 'components/icons/Bot'
import { Sparkles } from 'components/icons/Sparkles'
import Svg from 'components/elements/Svg'
import { enrichedSkills } from 'helpers/skills'

import {
  SKILL_CATEGORIES,
  SKILL_CATEGORY,
  UNCATEGORIZED_CATEGORY
} from './taxonomy'

const brandIcon = icon => {
  const BrandIcon = ({ color, ...props }) => (
    <Svg viewBox='0 0 24 24' fill={color || 'currentColor'} {...props}>
      <path d={icon.path} />
    </Svg>
  )

  return BrandIcon
}

const Kubernetes = brandIcon(siKubernetes)

const CATEGORY_ICONS = {
  consuming: Sparkles,
  automation: Globe,
  infrastructure: Layers,
  agent: Terminal,
  'other-skills': Grid3x3
}

const SKILL_ICONS = {
  browserless: Monitor,
  'create-local-skill': Terminal,
  difftool: Diff,
  'html-get': Code,
  'k8s-hpa-cost-tuning': Kubernetes,
  keyvhq: Zap,
  'loop-review': RefreshCw,
  metascraper: Search,
  microlink: Sparkles,
  'microlink-api': Link,
  'microlink-mcp': Bot,
  'nodejs-performance': Activity,
  optimo: Sparkles,
  'resolve-issues': GitPullRequest,
  'run-skill': Play,
  'seo-link-building': Waypoints,
  teardown: PencilRuler,
  'unavatar-api': CloudUpload,
  'use-pnpm': Package,
  'weekly-summary': CalendarDays
}

export const getSkillIcon = (slug, fallback) => SKILL_ICONS[slug] || fallback

const withIcon = category => ({
  ...category,
  icon: CATEGORY_ICONS[category.id]
})

export const getSkillCategory = slug =>
  withIcon(
    SKILL_CATEGORIES.find(({ id }) => id === SKILL_CATEGORY[slug]) ||
      UNCATEGORIZED_CATEGORY
  )

const withSkills = (category, skills) => ({ ...withIcon(category), skills })

const skillsIn = id =>
  enrichedSkills.filter(skill => SKILL_CATEGORY[skill.slug] === id)

const uncategorizedSkills = enrichedSkills.filter(
  skill => !SKILL_CATEGORY[skill.slug]
)

export const groupedSkills = [
  ...SKILL_CATEGORIES.map(category =>
    withSkills(category, skillsIn(category.id))
  ),
  withSkills(UNCATEGORIZED_CATEGORY, uncategorizedSkills)
].filter(category => category.skills.length > 0)
