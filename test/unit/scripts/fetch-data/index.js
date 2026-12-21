import { describe, expect, test, vi } from 'vitest'

import { runProviders } from '../../../../scripts/fetch-data/index'

const tick = () => new Promise(resolve => setTimeout(resolve, 5))

const providersOf = definitions => {
  const events = []
  const providers = Object.fromEntries(
    Object.entries(definitions).map(([name, { after, fails }]) => {
      const provider = vi.fn(async () => {
        events.push(`start ${name}`)
        await tick()
        if (fails) throw new Error(`${name} failed`)
        events.push(`end ${name}`)
        return name
      })
      provider.after = after
      return [name, provider]
    })
  )
  return { events, providers, load: name => providers[name] }
}

describe('fetch data providers', () => {
  test('runs providers that wait on nothing at the same time', async () => {
    const { events, load } = providersOf({ a: {}, b: {} })
    expect(await runProviders(['a', 'b'], load)).toEqual(['a', 'b'])
    expect(events).toEqual(['start a', 'start b', 'end a', 'end b'])
  })

  test('starts a provider only after the providers it waits on end', async () => {
    const { events, load } = providersOf({ a: { after: ['b'] }, b: {} })
    expect(await runProviders(['a', 'b'], load)).toEqual(['a', 'b'])
    expect(events).toEqual(['start b', 'end b', 'start a', 'end a'])
  })

  test('runs a provider once when several wait on it', async () => {
    const { providers, load } = providersOf({
      a: { after: ['c'] },
      b: { after: ['c'] },
      c: {}
    })
    await runProviders(['a', 'b', 'c'], load)
    expect(providers.c).toHaveBeenCalledTimes(1)
  })

  test('does not start a provider whose dependency fails', async () => {
    const { providers, load } = providersOf({
      a: { after: ['b'] },
      b: { fails: true }
    })
    await expect(runProviders(['a', 'b'], load)).rejects.toThrow('b failed')
    expect(providers.a).not.toHaveBeenCalled()
  })

  test('refuses providers that wait on each other', async () => {
    const { providers, load } = providersOf({
      a: { after: ['b'] },
      b: { after: ['a'] }
    })
    await expect(runProviders(['a', 'b'], load)).rejects.toThrow(
      'providers wait on each other: a -> b -> a'
    )
    expect(providers.a).not.toHaveBeenCalled()
    expect(providers.b).not.toHaveBeenCalled()
  })

  test('refuses a provider that waits on itself', async () => {
    const { load } = providersOf({ a: { after: ['a'] } })
    await expect(runProviders(['a'], load)).rejects.toThrow(
      'providers wait on each other: a -> a'
    )
  })
})
