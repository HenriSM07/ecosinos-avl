# EcoSinos Web – Painel de rastreamento

Frontend web (Next.js 14 + TypeScript + react-leaflet) do protótipo EcoSinos. Consome o backend
Node/Express e exibe, sobre o mapa, os **pontos de coleta** e a **posição do veículo** enviada pelo app móvel.

## Funcionalidades
- **Login** com o mesmo usuário do aplicativo (a sessão do backend expira em 1 hora).
- **Seletor de dispositivo:** lista todos os dispositivos que já enviaram telemetria (rota `GET /api/telemetry/devices`).
  ADMIN e COLETOR veem todos; os demais perfis veem só os próprios dados.
- **Ao vivo:** consulta o backend a cada 3 s (polling) e mostra posição, direção, velocidade, distância e aviso de "sem sinal".
- **Replay de trajetos:** o histórico é separado em trajetos (intervalo > 5 min sem pontos = novo trajeto). Cada trajeto
  mostra duração, distância, velocidade média e pontos. Reprodução com 1×–50×, barra de progresso e **perfil de velocidade**
  clicável. O trecho ainda não percorrido aparece tracejado em cinza.
- **Sincronização em lote:** pontos que o backend recebeu com mais de 10 s de atraso em relação à captura
  (`createdAt` − `capturedAt`) aparecem em **laranja pontilhado** no mapa e são contados em "Em lote".
- Mapa de **ruas** ou **satélite** (botão no canto superior direito do mapa), marcadores A/B de início e fim.

## Backend
Este painel exige a rota nova `GET /api/telemetry/devices` e a versão atualizada de `GET /api/telemetry/device/:id`
(que aceita o ID do usuário **ou** o ID de instalação do app, e os parâmetros `limit`, `from`, `to`).
Ambas estão em `src/controllers/telemetry.controller.ts` e `src/routes/telemetry.routes.ts` do backend.

## Execução
```bash
npm install
npm run dev        # http://localhost:3001
```
O painel procura o backend em `http://localhost:3000/api`. Para outro endereço, crie `.env.local` com
`NEXT_PUBLIC_API_URL=http://localhost:PORTA/api` (use o IP da máquina se abrir de outro aparelho).

## Observações
- O mapa de fundo precisa de internet (OpenStreetMap / Esri).
- A velocidade vem em m/s do GPS e é exibida em km/h.
- O modo ao vivo usa polling HTTP; o backend não possui WebSocket.
