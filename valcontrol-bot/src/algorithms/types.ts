// Дерево решений для интерактивного алгоритма проверки операции (FR-4.1)

export interface AlgorithmOption {
  label: string;
  nextStepId: string | null; // null => переход к результату this step's result
}

export interface AlgorithmStep {
  id: string;
  text: string;
  options?: AlgorithmOption[]; // если отсутствует — это финальный (терминальный) шаг
  result?: string; // текст вывода для терминального шага
}

export interface AlgorithmTree {
  startStepId: string;
  steps: Record<string, AlgorithmStep>;
}
