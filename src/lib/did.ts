import { Ed25519Provider } from 'key-did-provider-ed25519';
import { DID } from 'dids';
import { getResolver } from 'key-did-resolver';

/**
 * Civic Wallet Infrastructure
 * Implements W3C DID v1.1 using Ed25519 keys stored in LocalStorage (simulating Secure Enclave).
 */
export class CivicWallet {
  private static STORAGE_KEY = 'tte_seed';

  static async getOrCreate(): Promise<{ did: DID; seed: Uint8Array }> {
    let seedStr = localStorage.getItem(this.STORAGE_KEY);
    let seed: Uint8Array;

    if (!seedStr) {
      seed = crypto.getRandomValues(new Uint8Array(32));
      localStorage.setItem(this.STORAGE_KEY, btoa(String.fromCharCode(...seed)));
    } else {
      seed = new Uint8Array(atob(seedStr).split('').map(c => c.charCodeAt(0)));
    }

    const provider = new Ed25519Provider(seed);
    const did = new DID({ provider, resolver: getResolver() });
    await did.authenticate();
    return { did, seed };
  }

  static wipe() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
