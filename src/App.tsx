import { useCallback } from 'react';
import { AppShell, SplitPane } from './components/layout';
import { SQLEditor } from './components/editor';
import { CommandDock } from './components/command-dock';
import { VisualizerCanvas } from './components/visualizer';
import { useExecutionOrchestrator, useSQLParser } from './hooks';
import { useAppStore } from './store';
import './index.css';

function App() {
  const { run } = useExecutionOrchestrator();
  const { parse } = useSQLParser();
  const setRawSQL = useAppStore((state) => state.setRawSQL);

  const handleRun = useCallback(() => {
    run();
  }, [run]);

  const handleLoadPreset = useCallback((sql: string) => {
    setRawSQL(sql);
    parse(sql);
  }, [setRawSQL, parse]);

  const handleNewQuery = useCallback(() => {
    setRawSQL('');
    parse('');
  }, [setRawSQL, parse]);

  return (
    <AppShell
      onLoadPreset={handleLoadPreset}
      onNewQuery={handleNewQuery}
      onRunQuery={handleRun}
    >
      <SplitPane
        left={
          <div className="h-full flex flex-col bg-terminal-blue-dark">
            <div className="p-2 border-b border-terminal-gray/30 bg-terminal-blue">
              <span className="text-terminal-white font-mono text-sm">
                C:\VISUALIZER&gt;
              </span>
            </div>
            <div className="flex-1 overflow-hidden">
              <VisualizerCanvas />
            </div>
          </div>
        }
        right={
          <div className="h-full flex flex-col bg-terminal-blue">
            {/* Command Dock - Top Half */}
            <div className="h-1/2 flex flex-col border-b-2 border-terminal-gray">
              <div className="p-2 border-b border-terminal-gray/30 bg-terminal-blue-light">
                <span className="text-terminal-white font-mono text-sm">
                  C:\SQL_BLOCKS&gt;
                </span>
              </div>
              <div className="flex-1 overflow-auto">
                <CommandDock />
              </div>
            </div>

            {/* SQL Editor - Bottom Half */}
            <div className="h-1/2 flex flex-col">
              <SQLEditor onRun={handleRun} />
            </div>
          </div>
        }
      />
    </AppShell>
  );
}

export default App;
