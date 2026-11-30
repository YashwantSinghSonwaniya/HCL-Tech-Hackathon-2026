import 'dotenv/config';
import { env } from './config/env.js';
import { app } from './app.js';

app.listen(env.port, () => console.log(`DocCheck API listening on http://localhost:${env.port}`));
