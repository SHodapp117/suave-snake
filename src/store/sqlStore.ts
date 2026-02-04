import type { StateCreator } from 'zustand';
import type { ParseError } from '@/types/sql.types';
import type { CursorPosition } from '@/types/ui.types';

export interface SQLState {
  rawSQL: string;
  cursorPosition: CursorPosition;
  parseErrors: ParseError[];
  highlightedClause: { start: number; length: number } | null;

  setRawSQL: (sql: string) => void;
  setCursorPosition: (pos: CursorPosition) => void;
  insertAtCursor: (text: string) => void;
  setParseErrors: (errors: ParseError[]) => void;
  highlightClause: (start: number, length: number) => void;
  clearHighlight: () => void;
  clearSQL: () => void;
}

export const createSQLSlice: StateCreator<SQLState> = (set, get) => ({
  rawSQL: '',
  cursorPosition: { line: 0, column: 0 },
  parseErrors: [],
  highlightedClause: null,

  setRawSQL: (sql) => set({ rawSQL: sql }),

  setCursorPosition: (pos) => set({ cursorPosition: pos }),

  insertAtCursor: (text) => {
    const { rawSQL, cursorPosition } = get();
    const lines = rawSQL.split('\n');
    const currentLine = lines[cursorPosition.line] || '';

    const newLine =
      currentLine.slice(0, cursorPosition.column) +
      text +
      currentLine.slice(cursorPosition.column);

    lines[cursorPosition.line] = newLine;
    const newSQL = lines.join('\n');

    set({
      rawSQL: newSQL,
      cursorPosition: {
        line: cursorPosition.line,
        column: cursorPosition.column + text.length,
      },
    });
  },

  setParseErrors: (errors) => set({ parseErrors: errors }),

  highlightClause: (start, length) =>
    set({ highlightedClause: { start, length } }),

  clearHighlight: () => set({ highlightedClause: null }),

  clearSQL: () =>
    set({
      rawSQL: '',
      cursorPosition: { line: 0, column: 0 },
      parseErrors: [],
      highlightedClause: null,
    }),
});
