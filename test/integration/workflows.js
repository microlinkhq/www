import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import YAML from 'yaml'

import vitestConfig from '../../vitest.config'

const WORKFLOWS = path.join(process.cwd(), '.github/workflows')
const E2E = path.join(process.cwd(), 'test/e2e')
const expression = body => `\${{ ${body} }}`
const API_KEY_SECRET = expression('secrets.MICROLINK_API_KEY')
const UNSET_IN_LIVE = [
  'AGENT_ROUTES_URL',
  'HTML_TO_IMAGE_FREE',
  'RENDER_PAGE_ORIGIN'
]
const REPOSITORY = 'microlinkhq/www'

const workflow = name =>
  YAML.parse(fs.readFileSync(path.join(WORKFLOWS, `${name}.yml`), 'utf8'))

const stepNamed = (job, name) => job.steps.find(step => step.name === name)

const lowercased = value => JSON.parse(JSON.stringify(value).toLowerCase())

const runsFor = (job, github) =>
  vm.runInNewContext(job.if.toLowerCase(), {
    github: lowercased(github),
    endswith: (value, suffix) => value.endsWith(suffix)
  })

describe('test workflow', () => {
  test('runs every test project except e2e', () => {
    const offline = vitestConfig.test.projects
      .map(project => project.test.name)
      .filter(name => name !== 'e2e')
      .map(name => `--project ${name}`)

    expect(stepNamed(workflow('test').jobs.test, 'Test').run).toBe(
      ['pnpm test', ...offline].join(' ')
    )
  })
})

describe('deploy routes workflow', () => {
  const { on, jobs } = workflow('deploy-routes')
  const job = jobs['deploy-routes']
  const routes = stepNamed(job, 'Test the deployed routes')

  test.each([
    ['Preview – www', 'success', true],
    ['Production – www', 'success', true],
    ['Preview – design', 'success', false],
    ['Preview – www', 'pending', false],
    ['Preview – www', 'failure', false]
  ])('on a %s deploy in state %s, runs: %s', (environment, state, runs) => {
    const event = {
      deployment: { environment },
      deployment_status: { state }
    }

    expect(runsFor(job, { event })).toBe(runs)
  })

  test('triggers on deployment statuses', () => {
    expect(Object.keys(on)).toEqual(['deployment_status'])
  })

  test('tests the deployed commit against its own URL', () => {
    expect(stepNamed(job, 'Checkout').with.ref).toBe(
      expression('github.event.deployment.sha')
    )
    expect(routes.env.AGENT_ROUTES_URL).toBe(
      expression('github.event.deployment_status.environment_url')
    )
  })

  describe('the routes step', () => {
    let bin

    beforeAll(() => {
      bin = fs.mkdtempSync(path.join(os.tmpdir(), 'deploy-routes-'))
      fs.writeFileSync(path.join(bin, 'pnpm'), '#!/bin/sh\necho "$@"\n', {
        mode: 0o755
      })
    })

    afterAll(() => fs.rmSync(bin, { recursive: true, force: true }))

    const runStep = url =>
      spawnSync('bash', ['-e', '-c', routes.run], {
        env: { PATH: `${bin}:${process.env.PATH}`, AGENT_ROUTES_URL: url },
        encoding: 'utf8'
      })

    test('runs the routes test when the deploy has a URL', () => {
      const { status, stdout } = runStep('https://preview.example')

      expect(status).toBe(0)
      expect(stdout.trim()).toBe('test:e2e test/e2e/agent-routes.js')
    })

    test('fails instead of testing the live site when the URL is empty', () => {
      const { status, stdout } = runStep('')

      expect(status).not.toBe(0)
      expect(stdout).toBe('')
    })
  })
})

describe('live workflow', () => {
  const { on, jobs } = workflow('live')
  const job = jobs.live

  const pullRequest = (headRepository, actor) => ({
    event_name: 'pull_request',
    repository: REPOSITORY,
    actor,
    event: {
      pull_request: { head: { repo: { full_name: headRepository } } }
    }
  })

  test.each([
    ['a schedule', { event_name: 'schedule' }, true],
    ['a manual run', { event_name: 'workflow_dispatch' }, true],
    ['a branch pull request', pullRequest(REPOSITORY, 'someone'), true],
    ['a fork pull request', pullRequest('someone/www', 'someone'), false],
    ['a Dependabot one', pullRequest(REPOSITORY, 'dependabot[bot]'), false]
  ])('on %s, runs: %s', (_, github, runs) => {
    expect(runsFor(job, github)).toBe(runs)
  })

  test('triggers every night, on demand and on changes to itself', () => {
    expect(Object.keys(on).sort()).toEqual([
      'pull_request',
      'schedule',
      'workflow_dispatch'
    ])
    expect(on.schedule).toEqual([
      { cron: expect.stringMatching(/^\d+ \d+ \* \* \*$/) }
    ])
    expect(on.pull_request.paths).toEqual(['.github/workflows/live.yml'])
  })

  test('downloads the data before running every project', () => {
    const commands = job.steps.map(step => step.run)

    expect(commands).toContain('pnpm build:data')
    expect(commands.indexOf('pnpm test')).toBeGreaterThan(
      commands.indexOf('pnpm build:data')
    )
    expect(stepNamed(job, 'Build data').env.MICROLINK_API_KEY).toBe(
      API_KEY_SECRET
    )
  })

  test('gives the tests every variable e2e reads, except unset ones', () => {
    const variables = new Set(
      fs
        .readdirSync(E2E, { recursive: true })
        .filter(file => file.endsWith('.js'))
        .flatMap(file => [
          ...fs
            .readFileSync(path.join(E2E, file), 'utf8')
            .matchAll(/process\.env\.(\w+)/g)
        ])
        .map(([, name]) => name)
    )
    const { env } = stepNamed(job, 'Test')

    expect([...variables].sort()).toEqual(
      [...Object.keys(env), ...UNSET_IN_LIVE].sort()
    )
    expect(env.MICROLINK_API_KEY).toBe(API_KEY_SECRET)
  })
})
