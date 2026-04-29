import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';

/**
 * Atemporal Sync Engine
 * Uses Yjs CRDTs to ensure offline-first data integrity.
 */
export class TTESyncEngine {
  public doc: Y.Doc;
  private persistence: IndexeddbPersistence;

  constructor(roomName: string) {
    this.doc = new Y.Doc();
    this.persistence = new IndexeddbPersistence(roomName, this.doc);
  }

  getOccurrenceMap() {
    return this.doc.getMap<any>('occurrences');
  }

  getWitnessMap() {
    return this.doc.getMap<any>('witnesses');
  }

  onLoaded(callback: () => void) {
    this.persistence.on('synced', callback);
  }
}

export const syncEngine = new TTESyncEngine('tte_v1_main');
