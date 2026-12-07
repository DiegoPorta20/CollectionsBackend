import { z } from 'zod';
import { dateOnly, money } from '../../../shared/presentation/schemas.js';
import { MOVEMENT_TYPES } from '../domain/movement.js';

/** Fields of a movement, shared by the REST routes and `POST /sync`. */
export const movementFields = {
  type: z.enum(MOVEMENT_TYPES),
  amount: money({ min: 0.01 }),
  date: dateOnly,
  description: z.string().trim().min(1).max(150),
};
