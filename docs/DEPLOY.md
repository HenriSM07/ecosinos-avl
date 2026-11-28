# Publicação do EcoSinos (backend na nuvem + APK)

Guia para publicar o backend gratuitamente e gerar o APK do aplicativo móvel.
Os limites dos planos gratuitos mudam com frequência: confira as condições atuais em cada serviço.

## 1. Banco de dados (MongoDB Atlas, cluster gratuito M0)

1. Crie uma conta em mongodb.com/atlas e um cluster **M0 (Free)**.
2. Em *Database Access*, crie um usuário e senha de banco.
3. Em *Network Access*, libere `0.0.0.0/0` (o Render não tem IP fixo no plano gratuito).
4. Em *Connect > Drivers*, copie a string `mongodb+srv://...` e coloque o nome do banco antes do `?`
   (ex.: `.../ecosinos?retryWrites=true&w=majority`), trocando `<password>` pela senha do passo 2.

## 2. Backend (Render, plano gratuito)

1. Em render.com, crie uma conta e conecte o GitHub.
2. *New > Blueprint*, escolha o repositório `ecosinos-avl` (o arquivo `render.yaml` na raiz já traz as configurações).
3. Quando pedir, informe `MONGO_URI` com a string do passo 1. O `JWT_SECRET` é gerado automaticamente.
4. Aguarde o deploy e abra `https://<seu-servico>.onrender.com/api/health`. Deve responder em JSON.
5. Crie o usuário administrador (uma vez):

```powershell
Invoke-RestMethod -Method Post -Uri "https://<seu-servico>.onrender.com/api/users" -ContentType "application/json" -Body '{"name":"Admin","email":"admin@ecosinos.com","password":"admin123","role":"ADMIN"}'
```

No plano gratuito o serviço "dorme" após alguns minutos sem uso, e a primeira requisição demora (cerca de um minuto).
Abra o `/api/health` antes de usar o aplicativo. O painel web pode apontar para a nuvem com
`NEXT_PUBLIC_API_URL=https://<seu-servico>.onrender.com/api` em `web/.env.local`.

## 3. Aplicativo móvel (APK com EAS Build)

1. Edite `mobile/eas.json` e troque `https://SEU-BACKEND.onrender.com/api` pela URL do passo 2 (com `/api` no final).
2. Na pasta `mobile`:

```powershell
npx eas-cli login
npx eas-cli init
npx eas-cli build -p android --profile preview
```

3. Aceite a criação de um keystore quando perguntar. Ao terminar, o EAS mostra um link e um QR code para baixar o `.apk`.
4. No celular Android, permita instalar de fontes desconhecidas e instale o APK. O app não depende mais do Expo Go nem do Metro.

Observação: a captura de telemetria funciona com o aplicativo aberto e a tela ligada (rastreio em primeiro plano).
