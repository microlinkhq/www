const CARD_CONFIRMED = 'succeeded'

const getConfirmedSetup = async (stripePromise, clientSecret) => {
  const stripe = await stripePromise
  const { error, setupIntent } = await stripe.retrieveSetupIntent(clientSecret)
  if (error) throw error
  if (setupIntent.status !== CARD_CONFIRMED) {
    throw new Error(`Stripe did not confirm the card: ${setupIntent.status}`)
  }
  return setupIntent
}

export const confirmCardUpdate = async ({
  stripePromise,
  clientSecret,
  apiEndpoint,
  apiKey,
  customerId
}) => {
  const { id: setupIntentId } = await getConfirmedSetup(
    stripePromise,
    clientSecret
  )

  const response = await fetch(`${apiEndpoint}/payment/update`, {
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
    method: 'POST',
    body: JSON.stringify({ customerId, setupIntentId })
  })
  if (!response.ok) {
    throw new Error(`Card update failed with status ${response.status}`)
  }
}
