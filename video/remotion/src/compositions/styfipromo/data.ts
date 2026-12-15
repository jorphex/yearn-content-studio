// stYFI promo film data. Stake YFI, earn stables (rewards are paid in yvUSDC).
// stYFI dashboard 2026-11-17T13:42Z (block 26435131): base est APR 12.89% (packet-only), max est APR 32.22% (boost 2.5x, printed).
// yvUSDC-1 Kong snapshot 2026-11-17T13:55Z (block 26435000): realized 30d 4.42%, est APY 4.17% (oracle netAPY, packet-only), TVL $18.21M.
// No eyebrow labels; header persists across the whole film; claim line is a footer band inside the stables card.
// Color hierarchy: cream for words, blue for the rate numerals, the claim CTA and the stamp; rules gray; tags steel.
// socials/drafts/post-j-styfi-promo/claim-packet.json
export const HEADLINE_LINES = ['Stake YFI', 'Earn stables'];
export const STAMP = 'yearn.fi';
export const LOCK_COLUMNS = [
  {
    name: 'Your YFI',
    lines: ['stays staked'],
  },
  {
    name: 'Your stables',
    lines: ['sit in a Yearn vault', 'earn on their own'],
  },
];
export const CLAIM_LABEL = 'Claim anytime';
export const PRODUCT_COLUMNS = [
  {
    name: 'st-YFI',
    rate: '32.22%',
    rateTag: 'est APR with voting',
  },
  {
    name: 'yvUSDC',
    rate: '4.42%',
    rateTag: '30d realized',
  },
];
export const COPY = [
  'Yearn revenue, paid in stables.',
  'No four-year locks.',
  'Your rewards earn too.',
];
export const LOCK_IN = 10;
export const LOCK_OUT = 204;
export const COL_IN = [12, 20];
export const CLAIM_IN = 120;
export const RATES_IN = 212;
export const PROD_IN = [220, 232];
export const CAP_IN = [56, 118, 216];
export const CAP_OUT = [110, 208, 999];
export const STAMP_AT = 258;
