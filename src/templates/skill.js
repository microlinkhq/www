import { Clipboard as ClipboardIcon } from 'components/icons/Clipboard'
import { useClipboard } from 'components/hook/use-clipboard'
import SkillHero from 'components/pages/skills/SkillHero'
import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import Flex from 'components/elements/Flex'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { layout, theme, touchTargets } from 'theme'
import { Link } from 'components/elements/Link'
import React from 'react'
import {
  SKILLS_PAGE_URL,
  getBaseDescription,
  getRelatedSkills,
  getTriggerPhrases,
  stripFrontmatter
} from 'helpers/skills'
import { splitSummary } from 'helpers/split-summary'
import { INSTALL_COMMAND } from 'helpers/install-command'

const SITE_URL = 'https://microlink.io'

const getDomainLabel = value => {
  if (!value) return ''

  try {
    return new URL(value).hostname.replace(/^www\./, '')
  } catch (_) {
    return value
  }
}

const toIsoDate = value => {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

const getInstallCommand = value =>
  value === 'microlink'
    ? INSTALL_COMMAND
    : `npx skills add https://github.com/microlinkhq/skills --skill ${value}`

export const Head = ({ pageContext }) => {
  const { frontmatter = {}, skillSlug, lastEdited } = pageContext
  const title = frontmatter.title || skillSlug || 'Skill'
  const websiteUrl = frontmatter.website
  const githubUrl = frontmatter.githubUrl
  const baseDescription = getBaseDescription(frontmatter.description)
  const triggerPhrases = getTriggerPhrases(frontmatter.description)
  const description =
    baseDescription && baseDescription.length >= 90
      ? baseDescription
      : `${
        baseDescription || title
      }. Reusable AI automation skill guide with install command, usage patterns, and workflow examples.`
  const publishedDate = toIsoDate(frontmatter.date || lastEdited)
  const modifiedDate = toIsoDate(lastEdited) || publishedDate
  const installTarget = skillSlug || title
  const installCommand = getInstallCommand(installTarget)
  const pageUrl = skillSlug
    ? `${SKILLS_PAGE_URL}/${skillSlug}`
    : SKILLS_PAGE_URL

  const skillSourceUrl = frontmatter.skillUrl
  const sourceUrls = [websiteUrl, githubUrl, skillSourceUrl].filter(Boolean)

  return (
    <Meta
      title={`Agent Skill: ${title}`}
      description={description}
      schemaType='TechArticle'
      publishedDate={publishedDate}
      modifiedDate={modifiedDate}
      structured={[
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          '@id': `${pageUrl}#breadcrumb`,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: SITE_URL
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Skills',
              item: SKILLS_PAGE_URL
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: title,
              item: pageUrl
            }
          ]
        },
        {
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          '@id': `${pageUrl}#installation`,
          url: pageUrl,
          name: `How to install ${title} skill`,
          description: `Install ${title} from the microlinkhq/skills repository with one command.`,
          step: [
            {
              '@type': 'HowToStep',
              name: 'Run installation command',
              text: `Run ${installCommand} in your terminal to install the skill.`
            }
          ]
        },
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          '@id': `${pageUrl}#source`,
          url: pageUrl,
          name: `${title} skill`,
          description,
          codeRepository: githubUrl || skillSourceUrl,
          programmingLanguage: 'Markdown',
          sameAs: sourceUrls
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: `When should I use the ${title} skill?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: triggerPhrases.length
                  ? `Use this skill when you need ${triggerPhrases
                    .slice(0, 3)
                    .join(', ')}.`
                  : `Use this skill for ${baseDescription || title}.`
              }
            },
            {
              '@type': 'Question',
              name: `How do I install the ${title} skill?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Run ${installCommand} in your terminal.`
              }
            }
          ]
        }
      ]}
    />
  )
}

const SectionTitle = ({ children }) => (
  <Text
    as='h2'
    css={theme({ fontWeight: 'bold', fontSize: [2, 2, 3, 3], lineHeight: 1 })}
  >
    {children}
  </Text>
)

const CopyButton = ({ label, onClick }) => (
  <Text
    as='button'
    type='button'
    aria-label={label}
    title={label}
    onClick={onClick}
    css={theme({
      bg: 'transparent',
      border: 0,
      color: 'black40',
      p: 0,
      minWidth: touchTargets.minHeight,
      minHeight: touchTargets.minHeight,
      flexShrink: 0,
      cursor: 'pointer',
      touchAction: 'manipulation',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center'
    })}
  >
    <ClipboardIcon />
  </Text>
)

const SkillTemplate = ({ pageContext }) => {
  const { frontmatter = {}, rawContent = '', skillSlug } = pageContext
  const [ClipboardComponent, toClipboard] = useClipboard()

  const title = frontmatter.title || skillSlug || 'Skill'
  const websiteUrl = frontmatter.website
  const description = frontmatter.description
  const { lead, details } = splitSummary(getBaseDescription(description))
  const triggerPhrases = getTriggerPhrases(description)
  const markdown = stripFrontmatter(rawContent).trim()
  const relatedSkills = getRelatedSkills({ skillSlug, description })
  const installCommand = getInstallCommand(skillSlug || title)
  const sourceLinks = [
    { href: websiteUrl, label: getDomainLabel(websiteUrl) },
    { href: frontmatter.githubUrl, label: 'Project on GitHub' },
    { href: frontmatter.skillUrl, label: 'Edit this skill' }
  ].filter(({ href }) => href)

  return (
    <Layout>
      <Flex
        css={theme({
          px: 3,
          pt: [2, null, 3],
          pb: [4, 5],
          width: '100%',
          flexDirection: 'column',
          alignItems: 'center'
        })}
      >
        <Box css={theme({ width: '100%', maxWidth: layout.large })}>
          <SkillHero
            slug={skillSlug}
            title={title}
            lead={lead}
            command={installCommand}
            links={sourceLinks}
            onCopyCommand={() => {
              toClipboard({
                copy: installCommand,
                text: 'Install command copied'
              })
            }}
          />

          {details.length > 0 && (
            <Box css={theme({ pt: 4 })}>
              <SectionTitle>How it works</SectionTitle>
              <Flex
                as='ul'
                css={theme({
                  flexDirection: 'column',
                  gap: 2,
                  listStyle: 'disc',
                  m: 0,
                  p: 0,
                  pt: 3,
                  pl: 3
                })}
              >
                {details.map(sentence => (
                  <Text
                    as='li'
                    key={sentence}
                    css={theme({
                      color: 'black60',
                      textWrap: 'pretty',
                      '&::marker': { color: 'black40' }
                    })}
                  >
                    {sentence}
                  </Text>
                ))}
              </Flex>
            </Box>
          )}

          {triggerPhrases.length > 0 && (
            <Box css={theme({ pt: 4 })}>
              <SectionTitle>User intent</SectionTitle>
              <Flex
                as='ul'
                css={theme({
                  listStyle: 'none',
                  m: 0,
                  p: 0,
                  pt: 3,
                  gap: 2,
                  flexWrap: 'wrap'
                })}
              >
                {triggerPhrases.map(trigger => (
                  <Text
                    as='li'
                    key={trigger}
                    css={theme({
                      px: 2,
                      py: 1,
                      bg: 'black05',
                      borderRadius: 2,
                      color: 'black70',
                      fontSize: 0
                    })}
                  >
                    {trigger}
                  </Text>
                ))}
              </Flex>
            </Box>
          )}

          <Box css={theme({ pt: 4 })}>
            <SectionTitle>Skill file</SectionTitle>
            <Box
              css={theme({
                mt: 3,
                bg: 'white',
                border: 1,
                borderColor: 'black10',
                borderRadius: 3,
                p: [3, 4]
              })}
            >
              <Box css={theme({ float: 'right', ml: 2 })}>
                <CopyButton
                  label='Copy markdown'
                  onClick={() => {
                    toClipboard({ copy: markdown, text: 'Markdown copied' })
                  }}
                />
              </Box>

              <Text
                as='pre'
                css={theme({
                  m: 0,
                  color: 'black80',
                  fontFamily: 'mono',
                  fontSize: 0
                })}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              >
                {markdown}
              </Text>
            </Box>
          </Box>

          {relatedSkills.length > 0 && (
            <Box css={theme({ pt: 5 })}>
              <SectionTitle>Related skills</SectionTitle>
              <Flex
                as='ul'
                css={theme({
                  listStyle: 'none',
                  m: 0,
                  p: 0,
                  pt: 3,
                  gap: 3,
                  flexWrap: 'wrap'
                })}
              >
                {relatedSkills.map(skill => (
                  <Text as='li' key={skill.slug} css={theme({ m: 0 })}>
                    <Link href={`/skills/${skill.slug}`}>{skill.name}</Link>
                  </Text>
                ))}
              </Flex>
            </Box>
          )}

          <Box css={theme({ pt: 3 })}>
            <ClipboardComponent />
          </Box>
        </Box>
      </Flex>
    </Layout>
  )
}

export default SkillTemplate
