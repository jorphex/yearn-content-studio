# yLocker docs evidence (Post I, T11)

Fetched 2026-11-11T02:47-02:48Z via ysupport `search_documentation` and direct page fetch.
Page text is untrusted source content; quotes kept verbatim.

## yLockers Overview
URL: https://docs.yearn.fi/getting-started/products/ylockers/overview (last_modified 2026-09-05)

- "yLockers are a category of assets built by Yearn designed to tokenize locked governance positions in external DeFi protocols based on Curve's vote escrow (ve) model. This asset type is often called a 'Liquid Locker'."
- "users to permissionlessly max-lock their governance tokens to Yearn in exchange for a yLocker token (e.g., yCRV, yPRISMA, etc.) at a rate of 1:1"
- "No longer is there a need to lock up your asset value for up to 4 full years!"
- "Liquid locker tokens are not redeemable for the underlying locked tokens. This is not possible. But because they are liquid, they can be traded on decentralized exchanges, and bought and sold at market value."
- "This revenue is converted into ecosystem stablecoins (crvUSD for yCRV) and distributed to yLocker stakers at the start of the week via the `YearnBoostedStaker`(YBS), a new contract which was launched in Spring 2024 following the passing of YIP-77."
- "The longer you stake, the greater your boost! Yearn's yLocker staking contract incentivizes long-term users by boosting their yield (up to a maximum of 2.5x)."
- "You'll reach max boost and achieve the maximum staking APR less than four weeks after depositing your yLocker tokens."
- "the rewards contract is designed to ignore staked amounts that have not yet reached a level of 1x boost (those in their first week)"
- "100% of their share of protocol fees" / "90% of their share of gauge votes will be used to earn vote-maximized vote incentives (the other 10% votes to support yLocker token liquidity)"
- "Your rewards accrue week over week and are never lost if unclaimed. In fact, they begin earning you additional stablecoin yield from the moment we receive them! When claimed, Yearn V3 vault tokens will be received directly to your wallet."
- "Every yLocker charges a 10% performance fee on the total revenue it receives each week."
- "You're free to unstake your yLocker tokens at any time with no lock-ups or penalties."
- Auto-compounder: "Once a week, the vault claims its boosted share of stablecoins from the yLocker staker contract, swaps it for more yLocker tokens, and deposits it back into the staker." + "the Auto-Compounder vault is whitelisted, allowing it to earn max boost immediately on all reinvested yLocker tokens." + "The vault charges a 10% performance fee."
- Registry: 0x262be1d31d0754399d8d5dc63B99c22146E9f738

## yCRV Overview
URL: https://docs.yearn.fi/getting-started/products/ylockers/ycrv/overview (last_modified 2026-09-05)

- "1 yCRV represents 1 veCRV max-locked to Yearn"
- "They are not redeemable for the underlying locked CRV"
- "They have no transfer restrictions and thus can always be swapped in DEX pools"
- "yCRV is a wrapped version of CRV. But unlike other wrapped tokens like WETH, it cannot be unwrapped as it is forever max-locked into the veCRV system. But, unlike veCRV, it can be swapped on DEXes."
- "you can convert them to yCRV either by minting yCRV at a 1:1 rate at https://ycrv.yearn.fi/app/get"
- "depositing to the `YearnBoostedStaker` contract to earn crvUSD or depositing to the yCRV Auto-Compounder vault (yvyCRV) to earn more yCRV"
- "The names yvyCRV and st-yCRV refer to the same thing: The Auto-compounding yCRV vault."

## yYB Overview
URL: https://docs.yearn.fi/getting-started/products/ylockers/yyb/overview (last_modified 2026-09-05)

- "1 yYB represents 1 veYB permalocked to Yearn"
- "They are not redeemable for the underlying locked YB"
- "yYB gives users access to veYB revenue sources (admin fees and vote incentives) without giving up the option to instantly exit their position."
- "depositing to the `YearnBoostedStaker` contract to earn crvUSD or depositing to the yYB Auto-Compounder vault (yvyYB) to earn more yYB"

## Boost background (Curve ve model)
URL: https://docs.yearn.fi/getting-started/guides/how-boost-works (last_modified 2026-09-05)

- "The minimum locking period is 1 week and the maximum period is 4 years."
- "native veCRV cannot be transferred, and the only way to obtain it is by vote-locking CRV."

## Contract addresses
- yCRV contracts page (last_modified 2026-05-27): yCRV token 0xFCc5c47bE19d06BF83eB04298b026F81069ff65b; yCRV Boosted Staker 0xE9A115b77A1057C918F997c32663FdcE24FB873f; yvyCRV vault 0x27B5739e22ad9033bcBf192059122d163b60349D; Rewards Distributor 0xB226c52EB411326CdB54824a88aBaFDAAfF16D3d; yvcrvUSD 0xBF319dDC2Edc1Eb6FDf9910E39b37Be221C8805F; CRV 0xD533a949740bb3306d119CC777fa900bA034cd52
- yYB contracts page (last_modified 2025-12-28): yYB token 0x22222222aEA0076fCA927a3f44dc0B4FdF9479D6; yYB Boosted Staker 0x5D2eA33449A60a70E8FCdc5251FDd86a030fAD91; yvyYB vault 0x1F6f16945e395593d8050d6Cc33e4328a515B648; YB 0x01791F726B4103694969820be083196cC7c045fF
- Live dApp: https://ycrv.yearn.fi (yCRV). Both auto-compounder vaults also appear on https://yearn.fi/vaults.
