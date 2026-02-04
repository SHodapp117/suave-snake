import { memo, useMemo } from 'react';
import { SQL_KEYWORDS } from '@/constants/sql-keywords';

interface SyntaxHighlighterProps {
  sql: string;
}

export const SyntaxHighlighter = memo(function SyntaxHighlighter({
  sql,
}: SyntaxHighlighterProps) {
  const highlightedHTML = useMemo(() => {
    if (!sql) return '';

    let result = escapeHtml(sql);

    // Highlight keywords (clauses)
    for (const keyword of SQL_KEYWORDS.clauses) {
      const regex = new RegExp(`\\b(${keyword})\\b`, 'gi');
      result = result.replace(
        regex,
        '<span class="text-neon-green font-bold">$1</span>'
      );
    }

    // Highlight operators
    for (const op of SQL_KEYWORDS.operators) {
      const escapedOp = op.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b(${escapedOp})\\b`, 'gi');
      result = result.replace(
        regex,
        '<span class="text-neon-blue">$1</span>'
      );
    }

    // Highlight functions
    for (const func of SQL_KEYWORDS.functions) {
      const regex = new RegExp(`\\b(${func})\\s*\\(`, 'gi');
      result = result.replace(
        regex,
        '<span class="text-neon-pink">$1</span>('
      );
    }

    // Highlight strings (single quotes)
    result = result.replace(
      /'([^']*)'/g,
      '<span class="text-yellow-400">\'$1\'</span>'
    );

    // Highlight numbers
    result = result.replace(
      /\b(\d+(?:\.\d+)?)\b/g,
      '<span class="text-orange-400">$1</span>'
    );

    // Highlight table/column names after FROM, JOIN, ON
    result = result.replace(
      /(FROM|JOIN)\s+(\w+)/gi,
      '$1 <span class="text-cyan-400">$2</span>'
    );

    return result;
  }, [sql]);

  return (
    <pre
      className="font-mono text-sm whitespace-pre-wrap"
      dangerouslySetInnerHTML={{ __html: highlightedHTML }}
    />
  );
});

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
