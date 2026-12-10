import microlink from 'helpers/microlink'

const PRO_API_KEY_PLACEHOLDER = 'YOUR_API_KEY'

export const apiUrlFor = ({ url, params = {}, pro = false }) => {
  const options = pro ? { ...params, apiKey: PRO_API_KEY_PLACEHOLDER } : params
  return microlink.apiUrl(url, options)
}

export const mqlCodeFor = ({ url, params = {}, pro = false }) => ({
  url,
  ...params,
  ...(pro && { apiKey: PRO_API_KEY_PLACEHOLDER })
})
