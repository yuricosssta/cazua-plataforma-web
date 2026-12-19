import { z } from 'zod';

export const createPersonalTaskSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'A tarefa não pode estar vazia.')
    .max(500, 'A tarefa deve ter no máximo 500 caracteres.'),
  clientId: z.string().trim().min(1).max(128).optional(),
});

export const updatePersonalTaskSchema = z.object({
  completed: z.boolean({
    required_error: 'O campo completed é obrigatório.',
  }),
});

export const syncPersonalTaskItemSchema = z.object({
  clientId: z.string().trim().min(1).max(128),
  text: z
    .string()
    .trim()
    .min(1, 'A tarefa não pode estar vazia.')
    .max(500, 'A tarefa deve ter no máximo 500 caracteres.'),
  completed: z.boolean().optional().default(false),
  createdAt: z
    .union([z.number().int().positive(), z.string().datetime()])
    .optional(),
});

export const syncPersonalTasksSchema = z.object({
  tasks: z
    .array(syncPersonalTaskItemSchema)
    .max(500, 'Limite máximo de 500 tarefas por sincronização.'),
});

export type CreatePersonalTaskDto = z.infer<typeof createPersonalTaskSchema>;
export type UpdatePersonalTaskDto = z.infer<typeof updatePersonalTaskSchema>;
export type SyncPersonalTaskItemDto = z.infer<
  typeof syncPersonalTaskItemSchema
>;
export type SyncPersonalTasksDto = z.infer<typeof syncPersonalTasksSchema>;
