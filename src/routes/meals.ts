import { randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { knex } from '../database'
import { checkSessionIdExists } from '../middlewares/check-session-id-exists'

export async function mealRoutes(app: FastifyInstance) {
    app.post(
        '/',
        {
            preHandler: [checkSessionIdExists],
        },
        async (request, reply) => {
            const createMealBodySchema = z.object({
                name: z.string(),
                description: z.string(),
                dateTime: z.coerce.date(),
                isOnDiet: z.boolean(),
            })

            const { name, description, dateTime, isOnDiet } =
                createMealBodySchema.parse(request.body)

            const sessionId = request.cookies.sessionId

            const user = await knex('users').where({ session_id: sessionId }).first()

            if (!user) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                })
            }

            await knex('meals').insert({
                id: randomUUID(),
                user_id: user.id,
                name,
                description,
                date_time: dateTime.toISOString(),
                is_on_diet: isOnDiet,
            })

            return reply.status(201).send()
        },
    )

    app.get(
        '/',
        {
            preHandler: [checkSessionIdExists],
        },
        async (request, reply) => {
            const sessionId = request.cookies.sessionId

            const user = await knex('users').where({ session_id: sessionId }).first()

            if (!user) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                })
            }

            const meals = await knex('meals')
                .where({ user_id: user.id })
                .select('id', 'name', 'description', 'date_time', 'is_on_diet', 'created_at', 'updated_at')
                .orderBy('date_time', 'desc')

            return reply.send({ meals })
        },
    )

    app.get(
        '/:id',
        {
            preHandler: [checkSessionIdExists],
        },
        async (request, reply) => {
            const getMealParamsSchema = z.object({
                id: z.uuid(),
            })

            const { id } = getMealParamsSchema.parse(request.params)
            const sessionId = request.cookies.sessionId

            const user = await knex('users').where({ session_id: sessionId }).first()

            if (!user) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                })
            }

            const meal = await knex('meals')
                .where({
                    id,
                    user_id: user.id,
                })
                .select('id', 'name', 'description', 'date_time', 'is_on_diet', 'created_at', 'updated_at')
                .first()

            if (!meal) {
                return reply.status(404).send({
                    error: 'Meal not found',
                })
            }

            return reply.send({ meal })
        },
    )

    app.put(
        '/:id',
        {
            preHandler: [checkSessionIdExists],
        },
        async (request, reply) => {
            const updateMealParamsSchema = z.object({
                id: z.string().uuid(),
            })

            const updateMealBodySchema = z.object({
                name: z.string().optional(),
                description: z.string().optional(),
                dateTime: z.coerce.date().optional(),
                isOnDiet: z.boolean().optional(),
            })

            const { id } = updateMealParamsSchema.parse(request.params)
            const body = updateMealBodySchema.parse(request.body)
            const sessionId = request.cookies.sessionId

            const user = await knex('users').where({ session_id: sessionId }).first()

            if (!user) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                })
            }

            const meal = await knex('meals')
                .where({
                    id,
                    user_id: user.id,
                })
                .first()

            if (!meal) {
                return reply.status(404).send({
                    error: 'Meal not found',
                })
            }

            await knex('meals')
                .where({ id })
                .update({
                    name: body.name ?? meal.name,
                    description: body.description ?? meal.description,
                    date_time: body.dateTime
                        ? body.dateTime.toISOString()
                        : meal.date_time,
                    is_on_diet: body.isOnDiet ?? meal.is_on_diet,
                    updated_at: knex.fn.now(),
                })

            return reply.status(204).send()
        },
    )

    app.delete(
        '/:id',
        {
            preHandler: [checkSessionIdExists],
        },
        async (request, reply) => {
            const deleteMealParamsSchema = z.object({
                id: z.string().uuid(),
            })

            const { id } = deleteMealParamsSchema.parse(request.params)
            const sessionId = request.cookies.sessionId

            const user = await knex('users').where({ session_id: sessionId }).first()

            if (!user) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                })
            }

            const meal = await knex('meals')
                .where({
                    id,
                    user_id: user.id,
                })
                .first()

            if (!meal) {
                return reply.status(404).send({
                    error: 'Meal not found',
                })
            }

            await knex('meals').where({ id }).delete()

            return reply.status(204).send()
        },
    )

    app.get(
        '/metrics',
        {
            preHandler: [checkSessionIdExists],
        },
        async (request, reply) => {
            const sessionId = request.cookies.sessionId

            const user = await knex('users').where({ session_id: sessionId }).first()

            if (!user) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                })
            }

            const meals = await knex('meals')
                .where({ user_id: user.id })
                .orderBy('date_time', 'asc')

            const totalMeals = meals.length
            const totalMealsOnDiet = meals.filter((meal) => meal.is_on_diet).length
            const totalMealsOffDiet = totalMeals - totalMealsOnDiet

            let currentSequence = 0
            let bestSequence = 0

            for (const meal of meals) {
                if (meal.is_on_diet) {
                    currentSequence++
                    if (currentSequence > bestSequence) {
                        bestSequence = currentSequence
                    }
                } else {
                    currentSequence = 0
                }
            }

            return reply.send({
                totalMeals,
                totalMealsOnDiet,
                totalMealsOffDiet,
                bestSequenceOnDiet: bestSequence,
            })
        },
    )
}
