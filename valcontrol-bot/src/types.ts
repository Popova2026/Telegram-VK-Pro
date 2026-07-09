import type { Context } from "telegraf";
import type { RoleKey } from "./constants";

export type AwaitingInput = "search_documents" | "search_cases" | "ai_search";

export interface SessionData {
  role?: RoleKey;
  userId?: number; // id записи User в БД
  // текущий шаг активного алгоритма (FR-4.1)
  activeAlgorithm?: {
    algorithmId: number;
    stepId: string;
  };
  awaiting?: AwaitingInput;
}

export interface BotContext extends Context {
  session: SessionData;
}
