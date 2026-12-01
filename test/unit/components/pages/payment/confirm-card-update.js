import { afterEach, describe, expect, test, vi } from 'vitest'

import { confirmCardUpdate } from '../../../../../src/components/pages/payment/confirm-card-update'

const ENDPOINT = 'https://payments.example.com'

const stripeAnswering = result => ({
  retrieveSetupIntent: vi.fn(async () => result)
})

const confirm = stripe =>
  confirmCardUpdate({
    stripePromise: Promise.resolve(stripe),
    clientSecret: 'seti_1_secret_2',
    apiEndpoint: ENDPOINT,
    apiKey: 'key',
    customerId: 'cus_1'
  })

const stubServer = (body, status) => {
  const request = vi.fn(async () => Response.json(body, { status }))
  vi.stubGlobal('fetch', request)
  return request
}

describe('confirmCardUpdate', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('saves the card once Stripe confirms it', async () => {
    const request = stubServer({ status: 'success' }, 200)
    const stripe = stripeAnswering({
      setupIntent: { id: 'seti_1', status: 'succeeded' }
    })
    await confirm(stripe)

    expect(stripe.retrieveSetupIntent).toHaveBeenCalledWith('seti_1_secret_2')
    expect(request).toHaveBeenCalledOnce()
    const [url, options] = request.mock.calls[0]
    expect(url).toBe(`${ENDPOINT}/payment/update`)
    expect(options).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': 'key' }
    })
    expect(JSON.parse(options.body)).toEqual({
      customerId: 'cus_1',
      setupIntentId: 'seti_1'
    })
  })

  test.each([400, 401, 500])(
    'fails when the server answers %i',
    async status => {
      stubServer({ status: 'fail', message: 'No such customer' }, status)
      const stripe = stripeAnswering({
        setupIntent: { id: 'seti_1', status: 'succeeded' }
      })
      await expect(confirm(stripe)).rejects.toThrow(String(status))
    }
  )

  test('saves the setup Stripe confirmed, not one named elsewhere', async () => {
    const request = stubServer({ status: 'success' }, 200)
    await confirmCardUpdate({
      stripePromise: Promise.resolve(
        stripeAnswering({
          setupIntent: { id: 'seti_confirmed', status: 'succeeded' }
        })
      ),
      clientSecret: 'seti_confirmed_secret',
      apiEndpoint: ENDPOINT,
      apiKey: 'key',
      customerId: 'cus_1',
      setupIntentId: 'seti_other'
    })
    const { setupIntentId } = JSON.parse(request.mock.calls[0][1].body)
    expect(setupIntentId).toBe('seti_confirmed')
  })

  test('fails when the request to the server fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    const stripe = stripeAnswering({
      setupIntent: { id: 'seti_1', status: 'succeeded' }
    })
    await expect(confirm(stripe)).rejects.toThrow('offline')
  })

  test.each([
    'requires_payment_method',
    'requires_confirmation',
    'requires_action',
    'processing',
    'canceled'
  ])('never reaches the server while the card is %s', async status => {
    const request = stubServer({ status: 'success' }, 200)
    const stripe = stripeAnswering({ setupIntent: { id: 'seti_1', status } })
    await expect(confirm(stripe)).rejects.toThrow(status)
    expect(request).not.toHaveBeenCalled()
  })

  test('never reaches the server when Stripe returns an error', async () => {
    const request = stubServer({ status: 'success' }, 200)
    const error = new Error('No such setupintent')
    await expect(confirm(stripeAnswering({ error }))).rejects.toThrow(error)
    expect(request).not.toHaveBeenCalled()
  })

  test('never reaches the server when Stripe cannot load', async () => {
    const request = stubServer({ status: 'success' }, 200)
    await expect(confirm(null)).rejects.toThrow()
    expect(request).not.toHaveBeenCalled()
  })
})
