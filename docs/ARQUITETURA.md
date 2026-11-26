# Arquitetura do EcoSinos

## Componentes
| Componente | Tecnologias | Responsabilidade |
|------------|-------------|------------------|
| App móvel (`mobile/`) | React Native, Expo, expo-location | Cadastro de pontos e agendamentos; captura da posição, velocidade e direção (GPS); envio em tempo real e em lote |
| Backend (`backend/`) | Node.js, Express, TypeScript, MongoDB, JWT | Autenticação, pontos de coleta, agendamentos e armazenamento da telemetria |
| Painel web (`web/`) | Next.js 14, TypeScript, react-leaflet | Mapa com pontos de coleta, posição ao vivo, replay de trajetos e perfil de velocidade |

## Fluxo de dados da telemetria
1. O app captura um ponto (latitude, longitude, velocidade, direção, `capturedAt`) e o identifica pelo ID de instalação do app (`deviceId`).
2. **Com conexão:** `POST /api/telemetry` envia o ponto imediatamente.
3. **Sem conexão:** o ponto vai para um buffer local; ao reconectar, `POST /api/telemetry/batch` envia todos de uma vez.
4. O backend grava cada ponto em `TelemetryPoint` com `capturedAt` (quando o celular capturou) e `createdAt` (quando o backend recebeu).
5. O painel lê `GET /api/telemetry/device/:id` (aceita o ID do usuário ou o `deviceId`) e `GET /api/telemetry/devices`.

## Identificação de pontos sincronizados em lote
Um ponto cuja diferença `createdAt − capturedAt` passa de 10 segundos foi recebido com atraso, ou seja, veio da fila offline.
O painel desenha esses trechos em laranja pontilhado e conta quantos são, o que permite comprovar o comportamento offline no mapa.

## Endpoints de telemetria
| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| POST | `/api/telemetry` | Registra um ponto | JWT |
| POST | `/api/telemetry/batch` | Sincroniza um lote de pontos | JWT |
| GET | `/api/telemetry/devices` | Lista dispositivos com telemetria | JWT (ADMIN e COLETOR veem todos; demais, só os próprios) |
| GET | `/api/telemetry/device/:deviceId` | Histórico de pontos. Query: `limit` (até 20000), `from`, `to` | JWT (mesma regra de visibilidade) |

## Limitações conhecidas
- O "tempo real" do painel usa consulta periódica (polling a cada 3 s); não há WebSocket.
- O token JWT expira em 1 hora.
