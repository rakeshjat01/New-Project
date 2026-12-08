import dotenv from 'dotenv';
dotenv.config(); 
import express from 'express';
import cors from 'cors';
import v1Routes from './src/routes/v1Routes/index.js';
import healthRoutes from './src/routes/healthRoutes.js';;
import { errorHandler } from './src/middlewares/index.js'; 
import "./src/workers/index.js";

 

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/v1', v1Routes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});