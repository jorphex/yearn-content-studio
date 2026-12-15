// yLocker promo film data. Two protocols: Curve (veCRV -> yCRV) and Yield Basis (veYB -> yYB).
// Rates from Kong catalog 2026-11-11T04:18Z: yvyCRV realized 30d 16.01% / 7d 24.33% (no catalog estimate, snapshot block 26389089);
// yvyYB est 61.76% (performance.oracle.netAPY) / realized 30d 14.27% (snapshot block 26389015). Staked shares read at block 26389241.
// socials/drafts/post-i-lockers/claim-packet.json
export const HEADLINE_LINES = ['16.01% realized 30d', 'On locked CRV, still liquid'];
export const STAMP = 'yearn.fi';
export const LOCK_LABEL = 'CURVE + YIELD BASIS';
export const LOCK_COLUMNS = [
  {
    name: 'veCRV · veYB',
    lines: ['locked up to 4 years', 'cannot be transferred', 'no early exit'],
  },
  {
    name: 'yCRV · yYB',
    lines: ['minted 1:1', 'tradable on any DEX', 'never redeemable'],
  },
];
export const EARN_LABEL = 'TWO WAYS TO EARN';
export const EARN_ROWS = [
  {label: 'Stake in Boosted Staker', note: 'weekly crvUSD, boost up to 2.5x'},
  {label: 'Auto-compounder vault', note: 'claims weekly, buys more yCRV or yYB'},
];
export const PRODUCT_LABEL = 'SAME PLAYBOOK, TWO MARKETS';
export const PRODUCT_COLUMNS = [
  {
    name: 'yCRV',
    market: 'Curve / CRV',
    rate: '16.01%',
    rateTag: '30d realized',
    lines: ['24.33% 7d realized', '87.5% of supply staked'],
  },
  {
    name: 'yYB',
    market: 'Yield Basis / YB',
    rate: '61.76%',
    rateTag: 'est APY (oracle)',
    lines: ['14.27% 30d realized', '52.4% of supply staked'],
  },
];
export const COPY = [
  'Curve and Yield Basis. Same playbook.',
  'Stake for crvUSD, or compound into more.',
  'Locked positions you can still trade.',
];
export const HEADLINE_OUT = 52;
export const LOCK_IN = 56;
export const LOCK_OUT = 136;
export const COL_IN = [64, 76];
export const EARN_IN = 142;
export const EARN_OUT = 206;
export const ROW_START = [152, 162];
export const RATES_IN = 212;
export const PROD_IN = [220, 232];
export const CAP_IN = [62, 148, 216];
export const CAP_OUT = [138, 208, 999];
export const STAMP_AT = 258;
