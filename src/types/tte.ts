/**
 * TTE Core Data Entities
 */

export enum OccurrenceStatus {
  SUGGESTED = 'suggested',
  VERIFYING = 'verifying',
  COLLECTIVE = 'collective',
  RESOLVED = 'resolved',
  BREACHED = 'breached' // SLA Breach
}

export interface CitizenProfile {
  did: string;
  reputation: number;
  lastActive: number;
}

export interface EvidenceArtifact {
  id: string;
  contentHash: string;
  type: 'image' | 'video' | 'sensor';
  timestamp: number;
}

export interface Occurrence {
  id: string;
  hash: string; // Aggregate hash of evidence
  type: 'light' | 'water' | 'infrastructure' | 'security';
  description: string;
  geohash_coarse: string; // 5-6 chars (~1.2km precision for ZKP-lite)
  status: OccurrenceStatus;
  confidence: number; // 0-1 score
  creatorDid: string;
  timestamp: number;
  witnessCount: number;
}

export interface WitnessConfirmation {
  occurrenceId: string;
  did: string;
  timestamp: number;
  proofZkp: string; // Simulated ZKP hash
}

export interface CollectiveCase {
  id: string;
  problemType: string;
  occurrences: string[]; // Linked IDs
  thresholdStatus: number; // 0-100%
  slaDeadline: number;
  utilityPenalty: number; // Simulated Ethers value
}
