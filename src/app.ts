import cookie from '@fastify/cookie'
import fastify from 'fastify'
import { mealRoutes } from './routes/meals'
import { userRoutes } from './routes/users'

export const app = fastify()

app.register(cookie)

app.register(async (apiRoutes) => {
    apiRoutes.register(userRoutes, {
        prefix: '/users',
    })

    apiRoutes.register(mealRoutes, {
        prefix: '/meals',
    })
}, { prefix: '/api' })
