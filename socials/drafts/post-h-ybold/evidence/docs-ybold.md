# yBOLD docs evidence (Post H, T12)

Source: https://docs.yearn.fi/getting-started/products/yvaults/yBold
Fetched: 2026-11-10T09:37Z (fetch_url, full page)

Key quotes (exact):

- "yBOLD is Yearn's BOLD tokenized Stability Pool product."
- "1 yBOLD represents 1 BOLD deposited across Liquity V2's Stability Pools"
- "They are always redeemable for the underlying BOLD without any withdrawal fees or waiting period (the price-per-share stays at 1.0 by design)"
- "The way to capture the Stability Pool yield is to stake your yBOLD in the yBOLD Auto-Compounder vault (AKA ysyBOLD), whose value grows relative to yBOLD as rewards compound automatically. Bare yBOLD does not accrue yield on its own, only staked yBOLD (ysyBOLD) does."
- "When you deposit BOLD into yBOLD and stake it for ysyBOLD, Yearn routes your funds across Liquity V2's Stability Pools (currently the wstETH, rETH, and WETH branches, rebalanced toward the best yield)."
- Revenue sources: (1) "Liquidation gains: when a loan is liquidated, the pool absorbs its BOLD debt and seizes the collateral (wstETH/rETH/WETH) at roughly a 5% discount" (2) "Borrower interest: 75% of all interest paid by Liquity V2 borrowers is directed to the Stability Pool depositors, paid in BOLD."
- "The allocation between the different stability pools is re-evaluated every 30 minutes and if there's a more profitable allocation, the vault makes the change automatically."
- "The independent Pharos risk rating dashboard (https://pharos.watch/stablecoin/ybold-yearn/) gives yBOLD an 'A' safety rating."
- Risks: smart contract risk (wrapper + Liquity V2), protocol risk (bad debt/exploit), stability pool risk (losses possible; strategy refunds losses in yBOLD).
