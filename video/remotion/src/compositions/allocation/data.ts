// Allocation film data. Source: socials/drafts/post-a-allocation/claim-packet.json
// Evidence snapshot sha256 eda31696d5a2a091ccc33e46d57c0d497181853c192baf8c14f3be008c4fa1dc
// Block 26318364, observed 2026-11-01T07:16:11Z.

export const HEADLINE = 'Multi-strategy vaults';

export const VAULT = {
  name: 'USDC-1 yVault',
  symbol: 'yvUSDC-1',
  addressShort: '0xBe53A109…6204',
  totalAssets: '18,436,121.68 USDC',
  sharePrice: '1.123514',
  sharePriceNote: '1 share = 1.123514 USDC',
};

export interface Lane {
  name: string;
  debt: number;
}

const lane = (name: string, debtUsd: number): Lane => ({name, debt: debtUsd});

// Debt caps live in the claim packet; the film shows balances only.
export const LANES: Lane[] = [
  lane('USDC to USDS Depositor', 4602270.963991378),
  lane('USDC to sUSDS Lender', 1846616.5069144315),
  lane('Yearn USDC', 5930956.634505579),
  lane('stcUSD/USDC Pawn Broker Market', 6056639.249458082),
];

export const COPY = [
  'Deposit USDC. Get shares.',
  'Your deposit splits across multiple strategies.',
  'Each strategy earns on a different source.',
  'Yield flows back. Share value climbs.',
];
