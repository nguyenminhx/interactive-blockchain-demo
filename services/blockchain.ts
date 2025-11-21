import { sha256 } from '../utils/crypto';
import { IBlockData } from '../types';

/**
 * Represents a single block in the blockchain.
 */
export class Block implements IBlockData {
  public index: number;
  public timestamp: number;
  public data: string;
  public previousHash: string;
  public hash: string;
  public nonce: number;

  constructor(index: number, timestamp: number, data: string, previousHash: string = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = ''; 
  }

  /**
   * Generates SHA-256 hash based on block properties.
   */
  async calculateHash(): Promise<string> {
    const rawData = this.index + this.previousHash + this.timestamp + this.data + this.nonce;
    return await sha256(rawData);
  }

  /**
   * Implementation of Proof-of-Work.
   * Finds a hash starting with 'difficulty' number of zeros.
   */
  async mineBlock(difficulty: number, onProgress?: (nonce: number) => void): Promise<void> {
    const target = Array(difficulty + 1).join("0");
    
    // Force recalculate hash initially
    this.hash = await this.calculateHash();
    
    // Mining Loop
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = await this.calculateHash();
      
      // Visual feedback helper to prevent blocking UI completely
      if (this.nonce % 500 === 0 && onProgress) {
         onProgress(this.nonce);
         await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
  }
}

/**
 * Represents the entire blockchain.
 */
export class Blockchain {
  public chain: Block[];
  public difficulty: number;

  constructor(difficulty: number = 3) {
    this.chain = [];
    this.difficulty = difficulty;
  }

  createGenesisBlock(): Block {
    const genesis = new Block(0, Date.now(), "Genesis Block", "0");
    return genesis;
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Validates the integrity of the blockchain.
   * Checks for hash consistency and previous links.
   */
  async isChainValid(): Promise<boolean> {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Recalculate hash to check for data tampering
      const calculatedHash = await currentBlock.calculateHash();

      // Check 1: Hash Integrity (Data hasn't been modified)
      if (currentBlock.hash !== calculatedHash) {
        return false;
      }

      // Check 2: Link Integrity (Previous hash points to correct block)
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}