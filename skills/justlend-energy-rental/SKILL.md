---
name: justlend-energy-rental
description: >-
  Rent TRON Energy from the JustLend marketplace (cheaper than burning TRX for
  contract calls): check rental price, rent, and return energy. Use when the
  user wants to rent or return TRON energy, or lower transaction resource cost.
  Writes require the full MCP server plus a signing wallet. Not for bandwidth or
  staking-TRX-for-energy (that is TRX staking / freezing).
---

# JustLend Energy Rental

Energy rental skill for the JustLend marketplace. Rent TRON Energy at lower cost than burning TRX, enabling more efficient smart contract interactions.

> **Note**: This skill requires the full MCP server ([@justlend/mcp-server-justlend](https://github.com/justlend/mcp-server-justlend) `v2.0.0+`) which provides `rent_energy`, `get_energy_rental_dashboard`, `calculate_energy_rental_price`, and other rental tools.

## Why Rent Energy?

- **Save Costs**: Renting Energy is often 50-80% cheaper than burning TRX for transaction fees
- **High Throughput**: Perform more transactions without waiting for daily free energy recovery
- **Flexible Duration**: Rent for hours, days, or weeks based on your needs

## Tools (Full MCP Server)

| Tool | Description | Write? |
|------|-------------|--------|
| `get_energy_rental_dashboard` | Market data (TRX price, exchange rate, APY, energy per TRX; partial fallbacks mark unreadable fields `null` with `unknownFields`) | No |
| `get_energy_rental_params` | Verified on-chain params (fees, limits, pause status; fails closed if unread) | No |
| `calculate_energy_rental_price` | Live cost preview; pass `receiverAddress` to check active order state and obtain copy-safe `rentEnergyParams` | No |
| `get_energy_rental_rate` | Current on-chain rental rate (`rentalRate`, `stableRate`, `effectiveRate`) for a given TRX amount | No |
| `get_user_energy_rental_orders` | User's rental orders with explicit `complete`, `hasMore`, `cursor`/`eventCursor`, and `total` (`null` on incomplete/resumed slices) | No |
| `get_energy_rent_info` | Direct on-chain rental state for a specific `(renterAddress, receiverAddress)` pair | No |
| `get_return_rental_info` | Estimated refund breakdown for canceling an active rental (`isEstimateComplete`, `unknownFields`) | No |
| `rent_energy` | Rent or renew energy for a receiver address (v2.0.0 requires `maxPrepaymentTrx` and `expectedIsRenewal`) | **Yes** |
| `return_energy_rental` | Cancel an active rental and verify receipt / `ReturnResource` event log (`confirmationStatus`, `receiptParsed`) | **Yes** |

## Safety Rules & v2.0.0 Confirmation Workflow

1. **Always preview with `receiverAddress` first**: Call `calculate_energy_rental_price` with `receiverAddress`, `energyAmount`, `durationHours`, and `network`. Omitting `receiverAddress` returns a generic estimate (`receiverChecked: false`, `isRenewal: null`, `rentEnergyParams: null`) that cannot be passed to `rent_energy`.
2. **Use additive `durationHours` semantics**:
   - **New rental**: minimum `300,000` energy; `durationHours` is required and must be `>= 1` hour.
   - **Renewal** (active order already exists for the same receiver): minimum `50,000` added energy; `durationHours` is **optional and additive** (`0` or omitted keeps the existing remaining duration; `> 0` adds extra hours on top of `existingRemainingHours`; required `> 0` if remaining duration is exhausted). **Never** pass `totalDurationHours` back as `durationHours`.
3. **Require explicit user confirmation before `rent_energy`**: Show the user the `network`, `receiverAddress`, order type (`new` vs `renewal`), `energyAmount`, `existingRemainingHours` (for renewals), additive `durationHours`, `totalDurationHours`, and the maximum TRX prepayment ceiling (`maxPrepaymentTrx`, excluding network Gas).
4. **Forward `rentEnergyParams` verbatim (required v2.0.0 guards)**: After explicit user confirmation, call `rent_energy` with the exact `rentEnergyParams` returned by `calculate_energy_rental_price` — including `receiverAddress`, `energyAmount`, `durationHours`, required `maxPrepaymentTrx`, required `expectedIsRenewal`, and `network`. Do not reconstruct `maxPrepaymentTrx` from rounded display strings.
5. **Handle pre-sign aborts by re-previewing**: `rent_energy` re-verifies on-chain order state (`expectedIsRenewal` and renewal `rentBalance`) and live prepayment (`<= maxPrepaymentTrx` in exact SUN) right before signing (`beforeSign`). If it aborts because rates moved or an order opened/closed, re-run `calculate_energy_rental_price` and obtain fresh confirmation — never silently retry or switch between renewal and new rental.
6. **Respect order pagination completeness and deduplication**: When reading `get_user_energy_rental_orders`, inspect `complete`, `hasMore`, and `total` (`null` when incomplete or resumed). Pass `cursor` verbatim as `eventCursor` to continue event scans without switching sources; when merging slices across pages (especially with raw TronGrid cursors), deduplicate orders by `(renter, receiver)` per role list (`orders` / `receiverOrders`) and never report a partial/resumed slice as `total: 0`.
7. **Verify `return_energy_rental` receipts**: Check `confirmationStatus` and `receiptParsed`. Only treat `returnedTrxAmount`, `usageRental`, and `refundedDeposit` as confirmed when `confirmationStatus === "confirmed"` and `receiptParsed === true`. If status is `unconfirmed` or `unknown-receipt-status`, inspect the transaction and on-chain order state via `get_energy_rent_info` before retrying.

## Examples

- "Show me the current energy rental rates on JustLend."
- "Preview the cost to rent 300,000 energy for `T...` for 7 days."
- "Renew my energy rental for `T...` with 100,000 more energy and add 6 extra hours."
- "List my active energy rental orders and check whether the scan is complete."
- "Estimate the refund and cancel my active energy rental for `T...`."
