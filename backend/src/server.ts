import express, { Application, NextFunction, Request, Response } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import os from 'os';

import { connectDB } from './config/database';
import userRoutes from './routes/user.routes';
import collectionPointRoutes from './routes/collectionPoint.routes';
import appointmentRoutes from './routes/appointment.routes';
import telemetryRoutes from './routes/telemetry.routes';

const app: Application = express();

const PORT: number = Number(process.env.PORT) || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Backend do EcoSinos está saudável!' 
  });
});

app.use('/api/users', userRoutes);
app.use('/api/collection-points', collectionPointRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/telemetry', telemetryRoutes);

app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error('[ERRO GLOBAL] ', err.stack);
  res.status(500).json({
    message: 'Algo deu errado no servidor.',
    ...(process.env.NODE_ENV === 'development' && { error: err.message }),
  });
});

const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]!) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
};

const startServer = async () => {
  try {
    await connectDB();
    console.log('Banco de dados conectado com sucesso');

    const localIP = getLocalIP();

    app.listen(PORT, '0.0.0.0', () => {
      console.log('Servidor Express iniciado');
      console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Porta: ${PORT}`);
      console.log(`Endereço local: http://localhost:${PORT}`);
      console.log(`Endereço na rede: http://${localIP}:${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
      console.log('');
      console.log('Servidor aceitando conexões externas (emulador/dispositivos)');
      console.log('');
      console.log('Rotas disponíveis:');
      console.log('   → /api/users');
      console.log('   → /api/collection-points');
      console.log('   → /api/appointments');
      console.log('   → /api/telemetry');
    });
  } catch (error) {
    console.error('Falha ao conectar ao banco de dados:', error);
    process.exit(1);
  }
};

export default startServer;