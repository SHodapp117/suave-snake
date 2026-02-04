import { useMemo, useCallback } from 'react';
import { Parser } from 'node-sql-parser';
import { useAppStore } from '@/store';
import { mapASTToExecutionSteps } from '@/utils/executionOrderMapper';
import type { ExecutionStep, ParseError } from '@/types/sql.types';

interface UseSQLParserReturn {
  parse: (sql: string) => void;
  executionSteps: ExecutionStep[];
  errors: ParseError[];
  isValid: boolean;
  ast: any | null;
}

export function useSQLParser(): UseSQLParserReturn {
  const rawSQL = useAppStore((state) => state.rawSQL);
  const setRawSQL = useAppStore((state) => state.setRawSQL);
  const setParseErrors = useAppStore((state) => state.setParseErrors);
  const setSteps = useAppStore((state) => state.setSteps);
  const steps = useAppStore((state) => state.steps);

  const parser = useMemo(() => new Parser(), []);

  const parseSQL = useCallback(
    (sql: string): { ast: any | null; errors: ParseError[] } => {
      if (!sql.trim()) {
        return { ast: null, errors: [] };
      }

      try {
        const ast = parser.astify(sql, { database: 'MySQL' });

        // Handle array of statements (take first SELECT)
        const statement = Array.isArray(ast) ? ast[0] : ast;

        if (statement?.type !== 'select') {
          return {
            ast: null,
            errors: [{ message: 'Only SELECT statements are supported' }],
          };
        }

        return { ast: statement, errors: [] };
      } catch (error: any) {
        const errorMessage = error.message || 'Parse error';
        const lineMatch = errorMessage.match(/line (\d+)/i);
        const columnMatch = errorMessage.match(/column (\d+)/i);

        return {
          ast: null,
          errors: [
            {
              message: errorMessage,
              line: lineMatch ? parseInt(lineMatch[1], 10) : undefined,
              column: columnMatch ? parseInt(columnMatch[1], 10) : undefined,
            },
          ],
        };
      }
    },
    [parser]
  );

  // Memoized current AST - computed directly from rawSQL
  const currentAST = useMemo(() => {
    return parseSQL(rawSQL);
  }, [rawSQL, parseSQL]);

  // Memoized execution steps
  const executionSteps = useMemo(() => {
    if (!currentAST.ast) return [];
    return mapASTToExecutionSteps(currentAST.ast);
  }, [currentAST.ast]);

  const parse = useCallback(
    (sql: string) => {
      setRawSQL(sql);
      // Parse and update store
      const { ast, errors } = parseSQL(sql);
      setParseErrors(errors);
      if (ast) {
        setSteps(mapASTToExecutionSteps(ast));
      } else {
        setSteps([]);
      }
    },
    [setRawSQL, parseSQL, setParseErrors, setSteps]
  );

  return {
    parse,
    executionSteps: steps.length > 0 ? steps : executionSteps,
    errors: currentAST.errors,
    isValid: currentAST.errors.length === 0 && currentAST.ast !== null,
    ast: currentAST.ast,
  };
}
