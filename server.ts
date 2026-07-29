import express, { type Application, type Request, type Response } from 'express';
import dotenv from "dotenv";
import connectDB from './config/db.js';
import routes from './routes/index.js';

dotenv.config();
const app: Application = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/', routes);
connectDB().then(() => {
    app.listen(PORT, () => {
        try {
            console.log(`Server is running on http://localhost:${PORT}`);
        }
        catch (error) {
            console.error("Error starting the server:", error);
            process.exit(1);
        }
    })
});