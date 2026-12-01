const encode = ({ to, subject, body }) =>
  `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`

const paymentError = ({ subject }) =>
  encode({
    to: 'hello@microlink.io',
    subject,
    body: "Hello,\n\nSomething didn't work during checkout.\n\nCan you assist me?"
  })

export const emailUrl = {
  encode,
  paymentError
}
