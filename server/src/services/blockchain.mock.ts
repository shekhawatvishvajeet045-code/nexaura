import { generateMockTxHash } from '../utils/helpers.js';

/**
 * Mock Blockchain Service
 * 
 * Simulates blockchain interactions by generating mock transaction hashes
 * and logging events. Designed to be replaced with a real Web3 integration.
 */

interface BlockchainEvent {
  type: 'data_recorded' | 'reward_issued' | 'stake' | 'unstake';
  txHash: string;
  timestamp: Date;
  data: Record<string, unknown>;
}

class BlockchainMockService {
  private eventLog: BlockchainEvent[] = [];

  /**
   * Simulate recording environmental data on-chain
   */
  async recordData(dataId: string, validationScore: number): Promise<string> {
    const txHash = generateMockTxHash();

    const event: BlockchainEvent = {
      type: 'data_recorded',
      txHash,
      timestamp: new Date(),
      data: {
        dataId,
        validationScore,
        blockNumber: Math.floor(Math.random() * 1000000) + 18000000,
        gasUsed: Math.floor(Math.random() * 50000) + 21000,
      },
    };

    this.eventLog.push(event);
    console.log(`⛓️  [Blockchain] Data recorded: ${txHash.substring(0, 18)}...`);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 50));

    return txHash;
  }

  /**
   * Simulate issuing token rewards
   */
  async issueReward(userId: string, amount: number, reason: string): Promise<string> {
    const txHash = generateMockTxHash();

    const event: BlockchainEvent = {
      type: 'reward_issued',
      txHash,
      timestamp: new Date(),
      data: {
        userId,
        amount,
        reason,
        blockNumber: Math.floor(Math.random() * 1000000) + 18000000,
      },
    };

    this.eventLog.push(event);
    console.log(`💰 [Blockchain] Reward issued: ${amount} NEX → ${userId.substring(0, 8)}...`);

    await new Promise(resolve => setTimeout(resolve, 30));

    return txHash;
  }

  /**
   * Get recent blockchain events
   */
  getRecentEvents(limit = 20): BlockchainEvent[] {
    return this.eventLog.slice(-limit);
  }

  /**
   * Get event count
   */
  getEventCount(): number {
    return this.eventLog.length;
  }
}

export const blockchainService = new BlockchainMockService();
