# Post J tweets — stYFI promo

Options, landing `https://styfi.yearn.fi` (22 chars). Film: `yearn-styfi-promo-v1.mp4` sha256 `e1cc42bbde6f6e0bacf2c6915c1579e4fa680e5a59b7caf92a53114b5055a965`.

## Option A — yield-on-yield, no numbers

> Stake YFI, earn stables.
>
> st-YFI pays rewards in a Yearn USDC vault. Your stables keep earning too, so rewards grow on top of rewards.
>
> https://styfi.yearn.fi

## Option B — numbers, prose rhythm

> Stake YFI, earn stables.
>
> st-YFI pays up to 32.22% est APR with voting. Rewards land in a USDC vault that earned 4.42% over the last 30 days.
>
> https://styfi.yearn.fi

## Option C — evergreen, no numbers

> Stake YFI, earn stables.
>
> Rewards land in a Yearn USDC vault, so they keep earning on their own. No four-year locks.
>
> https://styfi.yearn.fi

## Option D — numbers, spec-sheet

> Stake YFI, earn stables.
>
> st-YFI: up to 32.22% est APR with voting. The reward vault: 4.42% realized over 30 days. Your rewards earn too.
>
> https://styfi.yearn.fi

## Counts

Link adds 23 (22 chars + separating space).

- Option A: 134 body chars, 157 with the link.
- Option B: 141 body chars, 164 with the link.
- Option C: 116 body chars, 139 with the link.
- Option D: 137 body chars, 160 with the link.

## Caveats kept

- All rates drift with staking flow and epoch accounting; the film figures come from same-hour captures 2026-11-17T13:42-13:55Z (dashboard block 26435131, Kong block 26435000; the 11:12Z read had 13.16%/32.91% and drifted before render). Re-pull before posting if a number goes in the tweet.
- 32.91% is the estimated max; voting on every counted proposal in the rolling window is required. 'with voting' stays in the tweet whenever the number does.
- 4.42% is realized 30d, not a promise; the est APY (4.17%) is packet-only.
- 'stables' is shorthand: the reward token is yvUSDC, a USDC vault share token redeemable for USDC.
- No unstake-mechanics, drip or exit-push language.
