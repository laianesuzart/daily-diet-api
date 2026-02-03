import { randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { knex } from '../database'

export async function userRoutes(app: FastifyInstance) {
    app.post('/', async (request, reply) => {
        const createUserBodySchema = z.object({
            name: z.string(),
            email: z.email(),
        })

        const { name, email } = createUserBodySchema.parse(request.body)

        const userExists = await knex('users').where({ email }).first()

        if (userExists) {
            return reply.status(400).send({
                error: 'User already exists',
            })
        }

        const sessionId = randomUUID()

        reply.cookie('sessionId', sessionId, {
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
        })

        await knex('users').insert({
            id: randomUUID(),
            name,
            email,
            session_id: sessionId,
        })

        return reply.status(201).send()
    })
}
