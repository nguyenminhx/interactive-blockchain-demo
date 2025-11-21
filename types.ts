export interface IBlockData {
  index: number;
  timestamp: number;
  data: string;
  previousHash: string;
  hash: string;
  nonce: number;
}

export enum ValidityStatus {
  Valid = 'VALID',
  InvalidHash = 'INVALID_HASH',
  BrokenLink = 'BROKEN_LINK'
}

export interface MiningConfig {
  difficulty: number;
}