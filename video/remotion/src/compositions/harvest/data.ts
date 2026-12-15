// Harvest film data. Source: socials/drafts/post-c-harvest/claim-packet.json
// Evidence: foundation study report receipt (example-claim.json, F04) + yield_accrual docs, captured 2026-11-01.
// Mechanic and one receipt only: no return guarantees, no fee destination claims.

export const HEADLINE = 'Harvest day';

export const COPY = [
  'A keeper calls report.',
  'Reports look like this.',
  'Profit unlocks over time.',
  'That window is profitMaxUnlockTime.',
];

// Verified StrategyReported receipt: Ethereum USDC-1, block 26317111, log index 130, 6 decimals.
export const RECEIPT = {
  title: 'report · USDC-1',
  time: '2026-11-01 03:04 UTC',
  rows: [
    {label: 'gain', value: '+3,253.600952'},
    {label: 'fees', value: '325.360095'},
    {label: 'loss', value: '0'},
    {label: 'tx', value: '0xfde0…93b2'},
    {label: 'block', value: '26317111'},
  ],
};

export const UNLOCK_LABEL = 'profitMaxUnlockTime';
