# JustLend Energy Rental

JustLend provides a marketplace for renting Energy, which is required for smart contract interactions on TRON.

This is the multi-step rental product. For the separately quoted, backend-broadcast direct-purchase
flow, use [`justlend-energy-purchase`](../skills/justlend-energy-purchase/SKILL.md).

## Why Rent Energy?
- **Save Costs**: Renting Energy is often cheaper than burning TRX for transaction fees.
- **High Throughput**: Perform more transactions without waiting for daily free energy.

## Rental Process
1. **Preview**: Call `calculate_energy_rental_price` with `receiverAddress`, `energyAmount`, and `durationHours` (required `>= 1` hour for new rentals; optional **additive** hours for renewals — never pass `totalDurationHours` back).
2. **Confirm**: Review the network, receiver, order type (`expectedIsRenewal`), energy amount, remaining/added/total duration, and maximum TRX prepayment ceiling (`maxPrepaymentTrx`).
3. **Execute**: Forward `rentEnergyParams` verbatim (including recommended `maxPrepaymentTrx` and `expectedIsRenewal` guards in `@justlend/mcp-server-justlend` `v1.1.4+`) to `rent_energy`. When provided, execution aborts before signing if live order state or prepayment diverges from the confirmed preview.
4. **Receipt**: Energy is delegated to the receiver address; when canceling via `return_energy_rental`, rely on `confirmationStatus === "confirmed"` and `receiptParsed === true` for finalized amounts.

See [`skills/justlend-energy-rental/SKILL.md`](../skills/justlend-energy-rental/SKILL.md) for the complete agent workflow and safety rules.
