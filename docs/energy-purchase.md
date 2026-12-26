# JustLend Energy Direct Purchase

Direct purchase obtains a live backend quote, signs a native TRX transfer locally, and submits the
signed transaction to the configured service. The client does not broadcast the payment itself.

## Lifecycle

`config → quote → explicit confirmation → sign only → backend submit/broadcast → order/history reconciliation`

Require `can_fulfill: true` and a transfer address from the latest quote. Stop on a contract
payment route or missing payee. Show the amount and payment address to the user, then pass
the confirmed `total_sun` as `expectedAmountSun` and `payment_address` as `expectedPayAddress`.

Terminal order states are `delivered`, `partial`, `failed`, `expired`, `cancelled`, and `refunded`.
A refund ends polling but does not mean energy was delivered or authorize another payment.

## Operational boundary

- The full MCP server uses the official mainnet production endpoint `https://energy-api.justlend.org` by default. `JUSTLEND_ENERGY_API_URL` selects an explicitly trusted custom/test service or the original mainnet endpoint for an outstanding payment. Never use a production endpoint with a non-mainnet signer. Recovery is bound to the original endpoint and provider.
- Purchase limits, supported durations, activation fees, unit prices, and resource-pool addresses are live API data.
- A signed transaction is sensitive because anyone holding it may broadcast it before expiration.
- After signing, an ambiguous result may persist the exact signed request in a local mode-`0600` recovery file. It is sensitive and broadcastable until expiry, and normal tool output must redact it.
- An ambiguous or tokenless idempotent result must retain a payment-risk marker and block a second payment until public history/order recovery clears it. `get_energy_payment_risk` takes no arguments, reports only the configured wallet’s unresolved state, and never replays or clears the signed request; any replay is confined to a separately confirmed `buy_energy_direct` recovery call.

See [`skills/justlend-energy-purchase/SKILL.md`](../skills/justlend-energy-purchase/SKILL.md) for the agent workflow and tool-level safety rules.
