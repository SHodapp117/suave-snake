import { memo } from 'react';
import { NeonButton } from '../ui/NeonButton';
import { useAppStore } from '@/store';

interface EditorToolbarProps {
  onRun: () => void;
  onFormat?: () => void;
  isRunning?: boolean;
}

export const EditorToolbar = memo(function EditorToolbar({
  onRun,
  onFormat,
  isRunning = false,
}: EditorToolbarProps) {
  const clearSQL = useAppStore((state) => state.clearSQL);
  const resetExecution = useAppStore((state) => state.resetExecution);
  const reset = useAppStore((state) => state.reset);
  const status = useAppStore((state) => state.status);
  const pauseExecution = useAppStore((state) => state.pauseExecution);
  const resumeExecution = useAppStore((state) => state.resumeExecution);

  const handleClear = () => {
    clearSQL();
    resetExecution();
    reset();
  };

  return (
    <div className="flex items-center gap-2 p-2 border-b border-terminal-gray bg-terminal-gray">
      <NeonButton
        onClick={onRun}
        disabled={isRunning}
        size="sm"
        variant="primary"
      >
        {isRunning ? 'Running...' : 'Run'}
      </NeonButton>

      {status === 'running' && (
        <NeonButton onClick={pauseExecution} size="sm" variant="secondary">
          Pause
        </NeonButton>
      )}

      {status === 'paused' && (
        <NeonButton onClick={resumeExecution} size="sm" variant="secondary">
          Resume
        </NeonButton>
      )}

      {onFormat && (
        <NeonButton onClick={onFormat} size="sm" variant="secondary">
          Format
        </NeonButton>
      )}

      <NeonButton onClick={handleClear} size="sm" variant="danger">
        Clear
      </NeonButton>

      <div className="flex-1" />

      <span className="text-xs text-terminal-blue-dark font-mono">
        Ctrl+Enter to run
      </span>
    </div>
  );
});
