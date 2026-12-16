import { beforeEach, expect, test, vi } from 'vitest'

const request = vi.fn()
vi.mock('../../../src/helpers/microlink', () => ({ default: { request } }))

const { BRAND_OPTIONS, NoBrandError, colorSchemeOf, fetchBrand } = await import(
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

test('asks for the dark scheme only when dark is chosen', async () => {
  request.mockResolvedValue({ data: { brand: {} } })
  await fetchBrand('https://vercel.com', { colorScheme: 'dark' })
  expect(request).toHaveBeenLastCalledWith('https://vercel.com', {
    ...BRAND_OPTIONS,
    colorScheme: 'dark'
  })
  await fetchBrand('https://vercel.com', { colorScheme: 'light' })
  expect(request).toHaveBeenLastCalledWith('https://vercel.com', BRAND_OPTIONS)
})

test('reads an unknown scheme as light', () => {
  expect(colorSchemeOf('dark')).toBe('dark')
  expect(colorSchemeOf('sepia')).toBe('light')
  expect(colorSchemeOf(undefined)).toBe('light')
})
