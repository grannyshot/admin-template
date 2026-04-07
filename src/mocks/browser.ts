import { setupWorker } from 'msw/browser'
import { authHandlers } from './handlers/auth'
import { dashboardHandlers } from './handlers/dashboard'
import { usersHandlers } from './handlers/users'

export const worker = setupWorker(...authHandlers, ...dashboardHandlers, ...usersHandlers)
