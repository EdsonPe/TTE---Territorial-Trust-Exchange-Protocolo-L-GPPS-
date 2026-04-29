import ngeohash from 'ngeohash';
import { Occurrence, OccurrenceStatus } from '../types/tte';

/**
 * Witness Network Aggregator
 * Implements the L-GPPS logic for forming collective cases.
 */
export class AggregationEngine {
  private static CONFIDENCE_THRESHOLD = 0.8;
  private static WITNESS_WEIGHT = 0.2;

  /**
   * Calculates territorial reliability and updates status.
   * 5 confirmations = Collective Case (Immutability upgrade).
   */
  static processOccurrence(
    occurrence: Occurrence, 
    witnessCount: number
  ): { status: OccurrenceStatus; confidence: number } {
    const rawConfidence = Math.min(1, witnessCount * this.WITNESS_WEIGHT);
    
    let status = occurrence.status;
    if (witnessCount >= 5 && status === OccurrenceStatus.SUGGESTED) {
      status = OccurrenceStatus.COLLECTIVE;
    }

    return {
      status,
      confidence: rawConfidence
    };
  }

  /**
   * Generates a coarse geohash for privacy-preserving location proof.
   */
  static getCoarseLocation(lat: number, lon: number): string {
    return ngeohash.encode(lat, lon, 6); // ~1km precision
  }
}
