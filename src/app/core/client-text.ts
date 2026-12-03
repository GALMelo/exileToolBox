/**
 * Tradutor do cliente do jogo em português → inglês, para funções puras (leitura do item copiado com Ctrl+C).
 * O GameText registra o tradutor quando carrega os textos; sem ele (cliente em inglês, testes), nada muda.
 */
export interface ClientTranslator {
  /** Nome em português → inglês (base, moeda...). */
  name(pt: string): string | null;
  /** Linha de mod em português → inglês, com os números do item. */
  line(pt: string): string | null;
  /** Nome em português de uma base em inglês (para achar a base no nome de um item mágico). */
  ptOf(en: string): string | null;
}

let current: ClientTranslator | null = null;

export function setClientTranslator(t: ClientTranslator | null): void {
  current = t;
}

export function clientTranslator(): ClientTranslator | null {
  return current;
}
