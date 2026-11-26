# EcoSinos Mobile

Aplicativo React Native (Expo + Expo Router) do EcoSinos: cadastro e login, pontos de coleta, agendamentos, mapa e
**telemetria** (tela `telemetry`), que envia a posição do dispositivo ao backend em tempo real ou em lote quando está offline.

## Executar
```bash
npm install
npm start          # abre o Expo; escaneie o QR code com o Expo Go
```
O app descobre o endereço do backend pelo IP da máquina que roda o Expo (porta 3000), em `utils/config/apiConfig.ts`.
Mantenha celular e computador na **mesma rede Wi-Fi** e o backend em execução.

## Estrutura
- `app/` – telas (Expo Router): `index` (login), `register`, `home`, `map`, `collection-point`, `appointments`, `telemetry`
- `components/` – componentes de interface
- `hooks/` – acesso à API (`useAuth`, `useCollectionPoint`, `useAppointment`, `useTelemetry`, `useUser`)
- `utils/` – configuração da API, modelos e tipos

Veja o [README da raiz](../README.md) para subir o projeto completo.
