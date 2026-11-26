
# EcoSinos Backend

Backend para o sistema EcoSinos - Plataforma de gerenciamento de resíduos e agendamentos de coleta.



## Tecnologias Utilizadas

- Node.js - Runtime JavaScript

- Express.js - Framework web

- TypeScript - Superset tipado do JavaScript

- MongoDB - Banco de dados NoSQL

- Mongoose - ODM para MongoDB

- JWT - Autenticação por tokens

- bcrypt - Criptografia de senhas
## Pré Requisitos

Node.js (versão 18 ou superior)

MongoDB (local ou Atlas)

npm ou yarn
## Instalação

Via terminal:

```bash
# Clone o repositório
git clone https://github.com/<seu-usuario>/ecosinos.git
cd ecosinos/backend

# Instale as dependências
npm install
```
    
## Configuração
**env** (copie `.env.example` para `.env` e preencha)
```bash
PORT=3000
MONGO_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/nome-do-banco
JWT_SECRET=sua-chave-secreta-jwt-aqui
```

```bash
Variável	        Descrição	                    Exemplo
PORT	            Porta do servidor	            3000
MONGO_URI	        URL de conexão com MongoDB	    mongodb+srv://user:pass@cluster.mongodb.net/dbname
JWT_SECRET	        Chave secreta para JWT	        minha-chave-super-secreta
```
## Execução

Modo desenvolvimento:

```bash
npm run dev
```
Modo produção:
```bash
npm run build
npm start
```
## Enpoints
Autenticação
```bash
| Método | Endpoint             | Descrição               | Autenticação  |
|--------|----------------------|-------------------------|---------------|
| POST   | /api/users           | Registrar novo usuário  | Pública       |
| POST   | /api/users/login     | Login e geração de token| Pública       |
```
Usuários
```bash
| Método | Endpoint                  | Descrição                       | Autenticação / Autorização        |
|--------|---------------------------|---------------------------------|-----------------------------------|
| GET    | /api/users                | Listar todos os usuários        | JWT + (COLETOR ou ADMIN)          |
| GET    | /api/users/:id            | Buscar usuário por ID           | JWT + (COLETOR ou ADMIN)          |
| PUT    | /api/users/:id            | Atualizar usuário               | JWT + ADMIN                       |
| DELETE | /api/users/:id            | Deletar usuário                 | JWT + ADMIN                       |
```
Pontos de Coleta
```bash
| Método | Endpoint                             | Descrição                                 | Autenticação / Autorização               |
|--------|--------------------------------------|-------------------------------------------|------------------------------------------|
| POST   | /api/collection-points               | Criar novo ponto de coleta                | JWT + (FORNECEDOR ou ADMIN)              |
| GET    | /api/collection-points               | Listar todos os pontos de coleta          | Pública                                  |
| GET    | /api/collection-points/:id           | Buscar ponto por ID                       | JWT + (FORNECEDOR ou ADMIN)              |
| GET    | /api/collection-points/user/:userId  | Listar pontos por ID de usuário           | JWT + (FORNECEDOR, COLETOR ou ADMIN)  |
```
Agendamentos
```bash
| Método | Endpoint                         | Descrição                              | Autenticação / Autorização        |
|--------|----------------------------------|----------------------------------------|-----------------------------------|
| POST   | /api/appointments                | Criar novo agendamento                 | JWT + (FORNECEDOR ou ADMIN)       |
| GET    | /api/appointments                | Listar todos os agendamentos           | JWT + (COLETOR ou ADMIN)          |
| PATCH  | /api/appointments/:id/status     | Atualizar status de um agendamento     | JWT + (COLETOR ou ADMIN)          |
```
Telemetria
```bash
| Método | Endpoint                         | Descrição                                            | Autenticação / Autorização |
|--------|----------------------------------|-------------------------------------------------------|------------------------------|
| POST   | /api/telemetry                   | Registrar um ponto (posição/velocidade) em tempo real  | JWT                          |
| POST   | /api/telemetry/batch             | Sincronizar lote de pontos armazenados offline         | JWT                          |
| GET    | /api/telemetry/devices           | Lista os dispositivos que enviaram telemetria          | JWT (ADMIN/COLETOR veem todos)|
| GET    | /api/telemetry/device/:deviceId  | Histórico por ID de usuário ou de instalação do app   | JWT                          |
```