import { memo, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { EditorToolbar } from './EditorToolbar';
import { useAppStore } from '@/store';
import { useSQLParser } from '@/hooks/useSQLParser';

interface SQLEditorProps {
  onRun?: () => void;
}

export const SQLEditor = memo(function SQLEditor({ onRun }: SQLEditorProps) {
  const rawSQL = useAppStore((state) => state.rawSQL);
  const setRawSQL = useAppStore((state) => state.setRawSQL);
  const parseErrors = useAppStore((state) => state.parseErrors);
  const status = useAppStore((state) => state.status);

  const { parse } = useSQLParser();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setRawSQL(newValue);
      parse(newValue);
    },
    [setRawSQL, parse]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Ctrl/Cmd + Enter to run
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        onRun?.();
      }
    },
    [onRun]
  );

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [rawSQL]);

  const hasErrors = parseErrors.length > 0;

  return (
    <div className="h-full flex flex-col bg-terminal-blue">
      <EditorToolbar onRun={onRun || (() => {})} isRunning={status === 'running'} />

      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Editor Area */}
        <div
          className={`
            flex-1 m-2 overflow-hidden border-2
            border-t-terminal-gray-dim border-l-terminal-gray-dim
            border-b-terminal-white border-r-terminal-white
            ${hasErrors ? 'border-terminal-error' : ''}
          `}
        >
          <div className="relative h-full bg-terminal-blue-dark">
            {/* Line Numbers */}
            <div className="absolute left-0 top-0 bottom-0 w-10 bg-terminal-blue border-r border-terminal-gray-dim overflow-hidden">
              <div className="p-3 text-right font-mono text-xs text-terminal-gray">
                {rawSQL.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
                {!rawSQL && <div>1</div>}
              </div>
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={rawSQL}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="
                absolute inset-0 pl-14 pr-4 py-3
                bg-transparent text-terminal-white font-mono text-sm
                resize-none outline-none
                placeholder:text-terminal-gray-dim
                caret-terminal-white
              "
              placeholder="-- Enter your SQL query here
SELECT * FROM users
JOIN orders ON users.id = orders.user_id
WHERE users.age > 25
ORDER BY users.name ASC;"
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
            />
          </div>
        </div>

        {/* Error Display */}
        {hasErrors && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-2 mb-2 p-2 border-2 border-terminal-error bg-terminal-blue-dark"
          >
            {parseErrors.map((error, i) => (
              <div key={i} className="text-terminal-error text-xs font-mono">
                {error.line && error.column
                  ? `Line ${error.line}:${error.column}: `
                  : ''}
                {error.message}
              </div>
            ))}
          </motion.div>
        )}

        {/* Quick Reference */}
        <div className="mx-2 mb-2 p-2 border border-terminal-gray bg-terminal-blue-dark text-xs font-mono">
          <div className="text-terminal-gray mb-1">Available Tables:</div>
          <div className="flex gap-4">
            <span className="text-terminal-success">users</span>
            <span className="text-terminal-gray-dim">(id, name, email, age, city)</span>
          </div>
          <div className="flex gap-4">
            <span className="text-terminal-highlight">orders</span>
            <span className="text-terminal-gray-dim">(id, user_id, product, amount, status)</span>
          </div>
        </div>
      </div>
    </div>
  );
});
