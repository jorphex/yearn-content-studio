# Onchain verification

Verify selected claims with direct reads.
Save the provider, chain ID, block number, block hash, timestamp, request and response.

## Verify a vault

1. Resolve the chain, address and version from the official UI and indexed metadata.
2. Call `eth_chainId` on the public RPC.
3. Select a finalized block supported by the chain and provider.
4. Fetch the block with `eth_getBlockByNumber`.
5. Check the deployed code and proxy implementation, where applicable.
6. Read `asset`, `decimals`, `totalAssets`, `totalSupply` and `pricePerShare` at that block.
7. Read the underlying token's `decimals()` at the same block.
8. Compare indexed fields only when their block matches the direct reads.

Use the [foundation collector](foundation/README.md#capture-new-evidence) for the USDC example.
See [verification limits](../verification/README.md#research-checks) for archived decimals evidence and checked scope.

If a provider rejects a historical read, try another public provider.
Save the failure. Keep authenticated RPC URLs out of evidence.

## Verify a report

1. Query reports for the selected vault and chain.
2. Validate every row's chain, emitter and event type before conversion.
3. Fetch `eth_getTransactionReceipt` for the selected transaction.
4. Require a successful receipt.
5. Match the transaction, emitter, block number and log index.
6. Match the signature and indexed strategy address.
7. Decode the event with the deployed vault's ABI.
8. Compare gain, loss, debt, fees and refunds.
9. Scale amounts with the checked underlying decimals.

The V3 signature is:

```text
StrategyReported(address,uint256,uint256,uint256,uint256,uint256,uint256)
0x7f2ad1d3ba35276f35ef140f83e3e0f17b23064fd710113d3f7a5ab30d267811
```

The strategy address is indexed.
The data words contain gain, loss, current debt, protocol fees, total fees and total refunds.
Use the V2 layout for V2 events.

One receipt verifies one event. Other rows remain indexed observations.
A report does not prove an offchain harvest schedule or realized profit.
Zero-economic-value reports can update accounting without profit.

## Historical collection

1. Bound `eth_getLogs` requests by block range, address and exact topics.
2. Retry failed requests with smaller ranges.
3. Save each range and its result.
4. Deduplicate by chain, transaction hash and log index.
5. Check range continuity and deployment blocks before claiming complete coverage.

Retain block hashes when reorganization risk matters.
Many providers require archive access for historical state.
An empty incomplete index does not prove inactivity.

## Deployment examples

Recheck these research addresses before each brief.

| Ethereum contract | Address | Canonical reference |
| --- | --- | --- |
| USDC-1 / stYFI reward vault | `0xBe53A109B494E5c9f97b9Cd39Fe969BE68BF6204` | [stYFI addresses](https://docs.yearn.fi/developers/addresses/styfi-contracts) |
| YFI | `0x0bc529c00C6401aEF6D220BE8C6Ea1667F6Ad93e` | [stYFI addresses](https://docs.yearn.fi/developers/addresses/styfi-contracts) |
| stYFI | `0x42b25284E8ae427D79da78b65DFFC232aAECc016` | [stYFI addresses](https://docs.yearn.fi/developers/addresses/styfi-contracts) |
| stYFIx | `0x9C42461AA8422926e3AEF7B1C6e3743597149d79` | [stYFI addresses](https://docs.yearn.fi/developers/addresses/styfi-contracts) |
| yvUSD | `0x696d02Db93291651ED510704c9b286841d506987` | [yvUSD addresses](https://docs.yearn.fi/developers/addresses/yvusd-contracts) |
| Locked yvUSD | `0xAaaFEa48472f77563961Cdb53291DEDfB46F9040` | [yvUSD addresses](https://docs.yearn.fi/developers/addresses/yvusd-contracts) |

The captured [middleware references disagree](foundation/FINDINGS.md#f07-styfi-middleware-references-disagree).
Check the deployed staking hook before making a current middleware claim.
Address tables do not prove current permissions.

| Indexed chain example | Chain ID | Explorer |
| --- | --- | --- |
| Ethereum | 1 | [Etherscan](https://etherscan.io/) |
| Optimism | 10 | [Optimistic Etherscan](https://optimistic.etherscan.io/) |
| Polygon | 137 | [PolygonScan](https://polygonscan.com/) |
| Sonic | 146 | [SonicScan](https://sonicscan.org/) |
| Base | 8453 | [BaseScan](https://basescan.org/) |
| Arbitrum | 42161 | [Arbiscan](https://arbiscan.io/) |
| Katana | 747474 | [KatanaScan](https://katanascan.com/) |

An indexed chain does not establish current deposits, product support or complete history.
