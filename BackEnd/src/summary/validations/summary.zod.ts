//src/summary/validations/summary.zod.ts
import { z } from 'zod';

export const summarizeTextSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'O texto para organização é obrigatório.')
    .max(100000, 'O texto excede o limite máximo permitido.'),
});

export type SummarizeTextDto = z.infer<typeof summarizeTextSchema>;
