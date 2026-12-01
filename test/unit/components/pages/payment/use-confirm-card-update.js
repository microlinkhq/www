import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../utils/headless-root'

const HOOK =
  '../../../../../src/components/pages/payment/use-confirm-card-update'
const PAGE_URL = 'https://microlink.io/payment/update'

const confirm = vi.hoisted(() => vi.fn())

vi.mock(
  '../../../../../src/components/pages/payment/confirm-card-update',
  () => ({ confirmCardUpdate: confirm })
)

const PROPS = {
  paymentState: 'redirected',
  stripePromise: Promise.resolve({}),
  clientSecret: 'seti_1_secret_2',
  apiEndpoint: 'https://payments.example.com',
  apiKey: 'key',
  customerId: 'cus_1'
}

describe('useConfirmCardUpdate', () => {
  let root
  let Probe

  const render = props =>
    act(async () => root.render(createElement(Probe, { ...PROPS, ...props })))

  beforeEach(async () => {
    vi.resetModules()
    confirm.mockReset()
    root = createHeadlessRoot({
      window: {
        location: {
          origin: 'https://microlink.io',
          pathname: '/payment/update'
        }
      }
    })
    const { useConfirmCardUpdate } = await import(HOOK)
    Probe = props => {
      useConfirmCardUpdate(props)
      return null
    }
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  })

  test('goes to success once the card is saved', async () => {
    confirm.mockResolvedValue()
    await render()
    const { paymentState, ...request } = PROPS
    expect(confirm).toHaveBeenCalledWith(request)
    expect(window.location).toBe(`${PAGE_URL}?status=success`)
  })

  test('goes to failed when the card is not saved', async () => {
    confirm.mockRejectedValue(new Error('Card update failed'))
    await render()
    expect(window.location).toBe(`${PAGE_URL}?status=failed`)
  })

  test('sends the update only once', async () => {
    confirm.mockReturnValue(new Promise(() => {}))
    await render()
    await render({ stripePromise: Promise.resolve({}) })
    expect(confirm).toHaveBeenCalledOnce()
  })

  test.each(['initial', 'processing', 'success', 'failed'])(
    'does nothing while the page is %s',
    async paymentState => {
      await render({ paymentState })
      expect(confirm).not.toHaveBeenCalled()
      expect(window.location.pathname).toBe('/payment/update')
    }
  )
})
