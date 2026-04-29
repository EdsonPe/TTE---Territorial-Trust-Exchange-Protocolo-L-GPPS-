# TTE - Territorial Trust Exchange (V1.0 L-GPPS)

Infraestrutura de Civic Tech de missão crítica para **Proof-of-Territory**. Esta plataforma permite que cidadãos reportem omissões territoriais (infraestrutura, saneamento, segurança) e transformem esses registros em ativos de evidência verificáveis através de uma rede de testemunhas (Witness Network).

## 🚀 Arquitetura e Stack
- **Frontend:** React + Vite (PWA) + Tailwind CSS + Framer Motion.
- **Identidade:** W3C DID v1.1 (Cacao/Ed25519) - Identidade cívica sem senhas.
- **Ledger & Backend:** Firebase Firestore (Simulando Ancoragem L0) com Security Rules endurecidas.
- **Sincronização:** Yjs (CRDT) + IndexedDB para capacidade offline-first total.
- **Geolocalização:** Provas de proximidade (ZKP-lite) via geohash coarse-coding (1.2km precision).
- **Inteligência:** Plotly.js para Mapas de Calor de Confiabilidade Territorial.
- **Smart Contracts:** Simulador de SLA Breach integrado para penalização automática de concessionárias.

## 🛠️ Pilares do Sistema
1. **DID Wallet:** Criação de carteira cívica local baseada em curvas elípticas.
2. **Witness Network:** Algoritmo L-GPPS que eleva uma ocorrência a "Caso Coletivo" após 5 confirmações independentes.
3. **Threshold Trust:** Sistema de pontuação de confiança baseado em reputação e proximidade física.
4. **SLA Simulator:** Gatilhos automáticos de "Breach" quando o território atinge índices críticos de omissão.

## ⚖️ Licença
SPDX-License-Identifier: Apache-2.0 (Mission-Critical Infrastructure)
