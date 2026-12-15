// stYFI governance film data. Site rates: same-hour capture set 2026-11-08T13:57-14:01Z; feed block 26370599 (aprBps 1314); scales re-read at latest 2026-11-08T13:59Z (epoch 19, staking 4/1, boost 6/1, M=2.5); yvUSDC est APY 4.61% (Kong block 26370389).
// socials/drafts/post-g-styfi-gov/claim-packet.json
export const HEADLINE_LINES = ["90% of Yearn's revenue", 'goes to YFI stakers.'];
export const STAMP = 'styfi.yearn.fi';
export const RATES = [
  {coin: 'styfi', name: 'stYFI', value: '13.14%–32.84%', unit: 'est APR'},
  {coin: 'usdc', name: 'yvUSDC', value: '4.61%', unit: 'APY'},
];
export const BOOST_CHIP = '2.5x boost';
export const COPY = [
  'Stake YFI. You hold stYFI 1:1.',
  'stYFI holders vote on governance proposals.',
  'Your vote rides the boost. Up to 2.5x est APR.',
  '90% of protocol revenue flows to YFI stakers.',
  'Stake. Vote. Earn.',
];
export const ROW_START = [160, 172];
export const PULSE_AT = [172, 184];
export const PAIR_IN = [22, 30];
export const PAIR_OUT = 92;
export const CARD_IN = 96;
export const CARD_OUT = 152;
export const CHIP_FLIP = 116;
export const PASSED_AT = 124;
export const BAR_IN = 218;
export const CAP_IN = [24, 100, 160, 220, 262];
export const CAP_OUT = [92, 150, 208, 252, 999];
