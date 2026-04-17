import express from 'express';
import { PORT } from './config/env.js';
import authRouter from './routes/auth.js';
import subscriptionRouter from './routes/subscription.js';
import userRouter from './routes/user.js';
import connectDB from './Database/mongodb.js';
import cookieParser from 'cookie-parser';
import errorMiddleware from './middlewares/error.js';
import arcjetMiddleware from './middlewares/arcjet.middleware.js';
import workflowRouter from './routes/workflow.js';
const app = express();

app.use(express.json()) ;
app.use(express.urlencoded({ extended: false })) ;//to process form data sent via urlencoded    
app.use(cookieParser());
app.use(arcjetMiddleware);
app.use('/api/auth', authRouter);
app.use('/api/subscriptions', subscriptionRouter);
app.use('/api/users', userRouter);
app.use('/api/workflow', workflowRouter);

app.use(errorMiddleware);

app.get('/', (req, res) => {
  res.send('wlc to subscription api !');
  connectDB()
});
 

app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
    await connectDB()
});

export default app; 



 