export const CHUNK_EXAMPLE = {
  url: 'https://docs.stripe.com/api',
  total: 25,
  chunks: [
    {
      text: 'The Stripe API is organized around [REST](https://en.wikipedia.org/wiki/Representational_State_Transfer). Our API has predictable resource-oriented URLs, accepts [form-encoded](https://en.wikipedia.org/wiki/POST_(HTTP)#Use_for_submitting_web_forms) request bodies, returns [JSON-encoded](https://www.json.org/) responses, and uses standard HTTP response codes, authentication, and verbs.\n\nYou can use the Stripe API in [sandboxes](https://docs.stripe.com/sandboxes) without affecting your live data or interacting with banking networks. The API key that you use to [authenticate](https://docs.stripe.com/api/authentication) the request determines whether the request runs in live mode or in a sandbox. Sandboxes support all v2 APIs. Test mode sandboxes support some [v2 APIs](https://docs.stripe.com/testing-use-cases#compare).\n\nThe Stripe API doesn’t support bulk updates. You can work on only one object per request.\n\nThe Stripe API differs for every account as we release new [versions](https://docs.stripe.com/api/versioning) and tailor functionality. [Log in](https://dashboard.stripe.com/login?redirect=https%3A%2F%2Fdocs.stripe.com%2Fapi) to see docs with your test key and data.\n\nWas this section helpful?Yes No',
      tokens: 278,
      headings: []
    },
    {
      text: '## Just getting started?\n\nCheck out our [development quickstart](https://docs.stripe.com/get-started/development-environment) guide.',
      tokens: 29,
      headings: ['Just getting started?']
    },
    {
      text: '## Authentication\n\nThe Stripe API uses [API keys](https://docs.stripe.com/keys) to authenticate requests. You can view and manage your API keys in [the Stripe Dashboard](https://dashboard.stripe.com/login?redirect=/apikeys).\n\nSandbox secret keys start with `sk_test_` and have unrestricted access to their sandboxes. In live mode, you configure a [restricted API key](https://docs.stripe.com/keys#create-restricted-api-key) (starts with `rk_live_`) with specific API permissions. Using a restricted API key with only a subset of API permissions limits the damage a bad actor could cause if they obtained the key. In both sandboxes and live mode, you can create as many restricted API keys as you need for different use cases or components of your application. We also create a live mode secret key (starts with `sk_live_`) that grants access to all Stripe API resources. To protect your business, use restricted API keys instead.\n\nYour API keys carry many privileges. Follow [best practices](https://docs.stripe.com/keys-best-practices) to keep your keys safe. Don’t embed secret or restricted API keys in source code or client-side applications. Instead, use your server platform’s secrets vault to provide keys to your server-side applications. If your platform doesn’t offer a secrets vault, set your keys in environment variables.\n\nFor added security, [Workload Identity Federation](https://docs.stripe.com/workload-identity-federation) lets your service authenticate without storing a long-lived API key. Your service exchanges a short-lived identity token from its cloud provider for a Stripe access token that expires after 1 hour.\n\nThe Stripe API authenticates requests using [HTTP Basic Auth](https://en.wikipedia.org/wiki/Basic_access_authentication). Provide your API key as the basic auth username value. You don’t need to provide a password.\n\nIf you need to authenticate using bearer auth (for example, for a cross-origin request), use `-H "Authorization: Bearer ``sk_test_...sk_test_...``"` instead of `-u ``sk_test_...sk_test_...`.\n\nMake all API requests over [HTTPS](https://en.wikipedia.org/wiki/HTTP_Secure). Calls made over plain HTTP fail. API requests without authentication also fail.\n\nWas this section helpful?Yes No',
      tokens: 479,
      headings: ['Authentication']
    }
  ]
}
