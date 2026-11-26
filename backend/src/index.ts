import * as dotenv from 'dotenv';
import startServer from './server';

dotenv.config();

console.log('Iniciando aplicação EcoSinos Backend...\n');

if (!process.env.MONGO_URI) {
  console.error('Erro: MONGO_URI não está definido no arquivo .env');
  console.log('Exemplo de .env:\nMONGO_URI=mongodb://localhost:27017/core-eco-sinos\nJWT_SECRET=sua_chave_super_secreta_aqui\nPORT=3000');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET não está definido. Usando valor padrão (não recomendado em produção)');
}

startServer().catch((error) => {
  console.error('Erro crítico ao iniciar o servidor:', error);
});