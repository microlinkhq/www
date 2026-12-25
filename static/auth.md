# Microlink auth.md

How an AI agent gets and uses credentials for [Microlink API](https://microlink.io/docs/api/getting-started/overview).

## Audience

Any agent, script, or MCP client that calls Microlink API on behalf of a human or an organization.

## Methods

Microlink API authenticates with an API key. There is no OAuth flow for the API. The hosted Microlink MCP server needs no key: the human signs in from the MCP client over OAuth.

| Method | Endpoint | Limit | Registration |
| --- | --- | --- | --- |
| Anonymous | `https://api.microlink.io` | 5 requests per day | None |
| Free API key | `https://pro.microlink.io` | 5 requests per day | [dashboard.microlink.io/signup](https://dashboard.microlink.io/signup) |
| Paid API key | `https://pro.microlink.io` | Plan quota | [microlink.io/pricing](https://microlink.io/pricing) |
| Hosted MCP server | `https://mcp.microlink.io` | Quota of the signed-in account | [microlink.io/integrations](https://microlink.io/integrations) |

## Registration

1. A human signs up at [dashboard.microlink.io/signup](https://dashboard.microlink.io/signup). The free API key is issued on signup.
2. To buy a paid plan from an agent, run the local [Microlink MCP](https://microlink.io/docs/api/getting-started/mcp) server (`npx -y @microlink/mcp`), call `microlink_create_checkout_session`, hand the returned checkout URL to the human, then poll `microlink_get_checkout_session` until it reports `ready`. The tools never return the key: the human receives it by email and in the dashboard. Only the local server includes these tools.

Agents never create accounts on their own: registration always ends with a human.

## Credential use

Send the key in the `x-api-key` header to the Pro endpoint:

```bash
curl -G https://pro.microlink.io \
  -H "x-api-key: $MICROLINK_API_KEY" \
  -d url=https://example.com
```

Keep the key out of URLs, logs, and client-side code. A key placed in a query string ends up in browser history and server logs.

To use Microlink from an MCP client, connect `https://mcp.microlink.io` and let the human sign in. No key goes in the client configuration.

Scripts, CI, and clients that only run local servers use the local MCP server (`@microlink/mcp`) instead. Set `MICROLINK_API_KEY` in the server environment. Where a human can sign in, the `microlink_login` tool signs in at the dashboard and saves a key.

## Errors

An invalid key returns `EAUTH`. Without a key, the anonymous quota returns HTTP `429` once spent. See [error codes](https://microlink.io/docs/api/basics/error-codes) and [rate limit](https://microlink.io/docs/api/basics/rate-limit).

## Machine-readable

- [API catalog](https://microlink.io/.well-known/api-catalog)
- [OpenAPI](https://microlink.io/openapi.json)
- [MCP server](https://registry.modelcontextprotocol.io/v0.1/servers/io.microlink%2Fmcp/versions/latest)
