# EcoSinos

Plataforma de gestão de **coleta seletiva de resíduos** com **telemetria veicular**: o aplicativo móvel
registra a posição do veículo de coleta (GPS do celular), o backend armazena os dados e o painel web mostra a
posição **ao vivo** e o **replay dos trajetos** sobre os pontos de coleta cadastrados.

Projeto desenvolvido como Projeto Final do curso de Análise e Desenvolvimento de Sistemas (UNISINOS),
dentro do artigo *Gestão Inteligente de Frotas com Sistemas AVL: Uso de Telemetria para Otimização Operacional*.

## Estrutura do repositório

```
ecosinos/
├── backend/   API REST – Node.js, Express, TypeScript, MongoDB (Mongoose), JWT
├── mobile/    Aplicativo móvel – React Native + Expo (cadastro, agendamento, mapa e telemetria)
├── web/       Painel web – Next.js 14, TypeScript, react-leaflet (ao vivo e replay)
└── docs/      Documentação (arquitetura e fluxo de dados)
```

Cada pasta é um projeto independente, com o próprio `package.json` e `node_modules`.

## Como funciona

```
 Celular (mobile)                 Backend (Express)               Painel (web)
 GPS → pontos de telemetria ───►  POST /api/telemetry        ◄──── GET /api/telemetry/device/:id
 (offline: buffer local e         POST /api/telemetry/batch        GET /api/telemetry/devices
  sincronização em lote)          MongoDB (TelemetryPoint)         mapa + replay de trajetos
```

- **Tempo real:** o app envia cada ponto assim que captura; o painel consulta o backend a cada 3 s.
- **Offline:** sem conexão, o app guarda os pontos localmente e os envia em lote ao reconectar. O painel
  identifica esses pontos (recebidos com atraso) em laranja no mapa.

Detalhes em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Pré-requisitos
- Node.js 18 ou superior
- MongoDB (local ou Atlas)
- Para o app: Expo Go no celular (ou emulador Android/iOS)

## Primeira execução

```bash
# 1) instalar as dependências dos três projetos
npm run install:all

# 2) configurar o backend
cp backend/.env.example backend/.env      # preencha MONGO_URI e JWT_SECRET

# 3) subir cada parte (um terminal para cada)
npm run dev:backend      # http://localhost:3000   (health: /api/health)
npm run dev:web          # http://localhost:3001
npm run dev:mobile       # abre o Expo; escaneie o QR code com o Expo Go
```

| Parte    | Porta padrão | Configuração |
|----------|--------------|--------------|
| backend  | 3000         | `backend/.env` (`PORT`, `MONGO_URI`, `JWT_SECRET`) |
| web      | 3001         | `web/.env.local` → `NEXT_PUBLIC_API_URL=http://localhost:3000/api` (opcional) |
| mobile   | Expo (8081)  | Descobre o backend pelo IP da máquina que roda o Expo (porta 3000); celular e computador na mesma rede Wi-Fi |

## Primeiro usuário
O cadastro é aberto (`POST /api/users`). Exemplo para criar um administrador:

```bash
curl -X POST http://localhost:3000/api/users -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@ecosinos.com","password":"admin123","role":"ADMIN"}'
```

Perfis: `ADMIN`, `COLETOR` e `FORNECEDOR`. ADMIN e COLETOR veem a telemetria de todos os dispositivos no painel.

## Scripts da raiz
| Comando | O que faz |
|---------|-----------|
| `npm run install:all` | instala as dependências de backend, mobile e web |
| `npm run dev:backend` / `dev:web` / `dev:mobile` | sobe cada parte em modo desenvolvimento |
| `npm run build:backend` / `build:web` | gera o build de produção |
| `npm run typecheck` | confere os tipos do backend e do painel web |

## Segurança
Nunca versione o arquivo `.env` (já está no `.gitignore`). Troque o `JWT_SECRET` e use senhas fortes fora do ambiente de testes.
