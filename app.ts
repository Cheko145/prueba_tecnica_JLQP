import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './src/config';
import createContainer from './src/container';
import createAuthRoutes from './src/interfaces/http/routes/authRoutes';
import createUserRoutes from './src/interfaces/http/routes/userRoutes';
import createDashboardRoutes from './src/interfaces/http/routes/dashboardRoutes';
import errorHandler from './src/interfaces/http/middlewares/errorHandler';

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

const { authController, userController, dashboardController } = createContainer();

app.use('/api/auth', createAuthRoutes(authController));
app.use('/api/users', createUserRoutes(userController));
app.use('/api/dashboard', createDashboardRoutes(dashboardController));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Servidor corriendo en puerto ${config.port} [${config.nodeEnv}]`);
});

export default app;
