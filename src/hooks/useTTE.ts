import { useState, useEffect } from 'react';
import { CivicWallet } from '../lib/did';
import { db, auth, initAuth, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { AggregationEngine } from '../lib/scoring';
import { Occurrence, OccurrenceStatus, WitnessConfirmation } from '../types/tte';
import { v4 as uuidv4 } from 'uuid';

export function useTTE() {
  const [did, setDid] = useState<string | null>(null);
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Initialize Wallet & Firebase
  useEffect(() => {
    let unsubscribe: () => void;

    const init = async () => {
      try {
        const wallet = await CivicWallet.getOrCreate();
        setDid(wallet.did.id);
        
        await initAuth();

        const q = query(collection(db, 'occurrences'), orderBy('timestamp', 'desc'));
        
        unsubscribe = onSnapshot(q, 
          (snapshot) => {
            const data: Occurrence[] = [];
            snapshot.forEach((doc) => {
              const d = doc.data();
              data.push({
                ...d,
                timestamp: d.timestamp?.toMillis ? d.timestamp.toMillis() : (d.timestamp || Date.now())
              } as Occurrence);
            });
            setOccurrences(data);
            setIsReady(true);
          },
          (error) => {
            // Ignore small startup errors/missing perms if just starting
            if (error.code === 'permission-denied') {
               console.warn("Aguardando permissões ou dados...");
               setIsReady(true);
            } else {
               handleFirestoreError(error, OperationType.LIST, 'occurrences');
            }
          }
        );
      } catch (err) {
        console.error("Initialization failed:", err);
        setIsReady(true); // Don't block UI forever
      }
    };
    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const createOccurrence = async (type: Occurrence['type'], description: string, lat: number, lon: number) => {
    if (!did) return;

    const id = uuidv4();
    const newOcc = {
      id,
      hash: btoa(uuidv4()), 
      type,
      description,
      geohash_coarse: AggregationEngine.getCoarseLocation(lat, lon),
      status: OccurrenceStatus.SUGGESTED,
      confidence: 0.1,
      creatorDid: did,
      timestamp: serverTimestamp(),
      witnessCount: 1
    };

    try {
      await setDoc(doc(db, 'occurrences', id), newOcc);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `occurrences/${id}`);
    }
  };

  const confirmOccurrence = async (id: string, lat: number, lon: number) => {
    if (!did || !auth.currentUser) return;
    
    const occRef = doc(db, 'occurrences', id);
    const occSnap = await getDoc(occRef);
    
    if (!occSnap.exists()) return;
    const occ = occSnap.data() as Occurrence;
    
    if (occ.creatorDid === did) return;

    // Proof of Proximity Check
    const currentGeo = AggregationEngine.getCoarseLocation(lat, lon);
    if (currentGeo !== occ.geohash_coarse) {
      throw new Error("Localização não coincide com a zona da ocorrência (ZKP Fail)");
    }

    const witnessId = auth.currentUser.uid;
    const witnessRef = doc(db, 'occurrences', id, 'witnesses', witnessId);
    
    try {
      const witnessSnap = await getDoc(witnessRef);
      if (witnessSnap.exists()) {
        alert("Você já testemunhou esta ocorrência.");
        return;
      }

      const witness: WitnessConfirmation = {
        occurrenceId: id,
        did,
        timestamp: Date.now(),
        proofZkp: btoa(uuidv4())
      };

      await setDoc(witnessRef, {
        ...witness,
        timestamp: serverTimestamp()
      });

      // Recaculate stats
      const witnessesSnap = await getDocs(collection(db, 'occurrences', id, 'witnesses'));
      const count = witnessesSnap.size;
      
      const { status, confidence } = AggregationEngine.processOccurrence(occ, count);
      
      await updateDoc(occRef, { 
        status, 
        confidence, 
        witnessCount: count 
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `occurrences/${id}/witnesses/${witnessId}`);
    }
  };

  const simulateSLAContract = async (id: string) => {
    try {
      const occRef = doc(db, 'occurrences', id);
      const occSnap = await getDoc(occRef);
      
      if (!occSnap.exists()) return;
      const occ = occSnap.data() as Occurrence;

      if (occ.status !== OccurrenceStatus.COLLECTIVE) {
        alert("Apenas casos COLETIVOS podem triggerar Smart SLAs.");
        return;
      }

      console.log(`[L0-LEDGER] Executando Smart Contract Breach...`);
      
      await updateDoc(occRef, {
        status: OccurrenceStatus.BREACHED,
        confidence: 1.0
      });
      
      alert("SLA BREACH DETECTADO: Registro imutável atualizado no Ledger.");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `occurrences/${id}`);
    }
  };

  return {
    did,
    occurrences,
    isReady,
    createOccurrence,
    confirmOccurrence,
    simulateSLAContract
  };
}
