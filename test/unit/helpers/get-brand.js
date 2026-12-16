import { beforeEach, expect, test, vi } from 'vitest'

const request = vi.fn()
vi.mock('../../../src/helpers/microlink', () => ({ default: { request } }))

const { BRAND_OPTIONS, NoBrandError, fetchBrand } = await import(
  '../../../src/helpers/get-brand'
)

beforeEach(() => request.mockReset())

test('asks for brand only, without metadata', async () => {
  request.mockResolvedValue({ data: { brand: { colorScheme: 'light' } } })
  await fetchBrand('https://stripe.com')
  expect(request).toHaveBeenCalledWith('https://stripe.com', BRAND_OPTIONS)
  expect(BRAND_OPTIONS).toEqual({ brand: true, meta: false })
})

test('returns the brand answer', async () => {
  const brand = { colorScheme: 'dark' }
  request.mockResolvedValue({ data: { brand } })
  expect(await fetchBrand('https://linear.app')).toBe(brand)
})

test('fails with NoBrandError when the answer has no brand', async () => {
  request.mockResolvedValue({ data: { brand: null } })
  await expect(
    fetchBrand('https://example.com/file.pdf')
  ).rejects.toBeInstanceOf(NoBrandError)
})
