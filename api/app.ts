import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'

import vehicleRoutes from './src/routes/vehicles.js'
import locationRoutes from './src/routes/locations.js'
import scheduleRoutes from './src/routes/schedules.js'
import inventoryRoutes from './src/routes/inventory.js'
import salesRoutes from './src/routes/sales.js'
import dashboardRoutes from './src/routes/dashboard.js'
import extensionRoutes from './src/routes/extensions.js'

import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/health', (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: '午市游牧者 API 服务正常',
    timestamp: new Date().toISOString()
  })
})

app.use('/api/vehicles', vehicleRoutes)
app.use('/api/locations', locationRoutes)
app.use('/api/schedules', scheduleRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/sales', salesRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api', extensionRoutes)

app.use(errorHandler)
app.use(notFoundHandler)

export default app
