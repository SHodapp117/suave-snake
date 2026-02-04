import { type ReactNode, useState, useCallback, useRef, useEffect } from 'react';
import { SQL_PRESETS, PRESET_CATEGORIES, type SQLPreset } from '@/constants/sql-presets';

interface AppShellProps {
  children: ReactNode;
  onLoadPreset?: (sql: string) => void;
  onNewQuery?: () => void;
  onRunQuery?: () => void;
}

interface MenuItemProps {
  label: string;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  hasSubmenu?: boolean;
  submenuItems?: React.ReactNode;
}

function MenuItem({ label, shortcut, onClick, disabled, hasSubmenu, submenuItems }: MenuItemProps) {
  const [showSubmenu, setShowSubmenu] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (hasSubmenu) setShowSubmenu(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setShowSubmenu(false), 150);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={onClick}
        disabled={disabled}
        className={`
          w-full px-4 py-1 text-left text-xs font-mono flex items-center justify-between
          ${disabled
            ? 'text-terminal-gray-dim cursor-not-allowed'
            : 'text-terminal-blue-dark hover:bg-terminal-blue-light hover:text-terminal-white'
          }
        `}
      >
        <span>{label}</span>
        <span className="ml-4 text-terminal-gray-dim">
          {hasSubmenu ? '►' : shortcut || ''}
        </span>
      </button>

      {/* Cascading Submenu */}
      {hasSubmenu && showSubmenu && (
        <div
          className="
            absolute left-full top-0 -mt-px
            bg-terminal-gray border-2
            border-t-terminal-white border-l-terminal-white
            border-b-terminal-gray-dim border-r-terminal-gray-dim
            shadow-md min-w-[180px] z-50
          "
        >
          {submenuItems}
        </div>
      )}
    </div>
  );
}

function MenuDivider() {
  return (
    <div className="my-1 mx-2 border-t border-terminal-gray-dim" />
  );
}

export function AppShell({ children, onLoadPreset, onNewQuery, onRunQuery }: AppShellProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuBarRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = useCallback((menu: string) => {
    setActiveMenu((prev) => (prev === menu ? null : menu));
  }, []);

  const handlePresetSelect = useCallback((preset: SQLPreset) => {
    onLoadPreset?.(preset.sql);
    setActiveMenu(null);
  }, [onLoadPreset]);

  const handleNewQuery = useCallback(() => {
    onNewQuery?.();
    setActiveMenu(null);
  }, [onNewQuery]);

  const handleRunQuery = useCallback(() => {
    onRunQuery?.();
    setActiveMenu(null);
  }, [onRunQuery]);

  // Group presets by category
  const presetsByCategory = PRESET_CATEGORIES.map((cat) => ({
    ...cat,
    presets: SQL_PRESETS.filter((p) => p.category === cat.id),
  }));

  return (
    <div className="h-screen w-screen bg-terminal-blue overflow-hidden flex flex-col">
      {/* Title Bar - Classic Windows Style */}
      <header className="h-8 bg-gradient-to-r from-terminal-blue-light to-terminal-blue border-b-2 border-terminal-gray flex items-center px-2 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-terminal-white font-mono text-sm font-bold">
            SQL Visualizer
          </span>
          <span className="text-terminal-gray text-xs font-mono">
            - [C:\Program Files\SQLViz]
          </span>
        </div>
        <div className="ml-auto flex gap-1">
          <button className="w-5 h-4 bg-terminal-gray border border-t-terminal-white border-l-terminal-white border-b-terminal-gray-dim border-r-terminal-gray-dim text-terminal-blue-dark text-xs font-bold flex items-center justify-center">
            _
          </button>
          <button className="w-5 h-4 bg-terminal-gray border border-t-terminal-white border-l-terminal-white border-b-terminal-gray-dim border-r-terminal-gray-dim text-terminal-blue-dark text-xs font-bold flex items-center justify-center">
            □
          </button>
          <button className="w-5 h-4 bg-terminal-gray border border-t-terminal-white border-l-terminal-white border-b-terminal-gray-dim border-r-terminal-gray-dim text-terminal-blue-dark text-xs font-bold flex items-center justify-center">
            ×
          </button>
        </div>
      </header>

      {/* Menu Bar */}
      <div
        ref={menuBarRef}
        className="h-6 bg-terminal-gray border-b border-terminal-gray-dim flex items-center px-1 flex-shrink-0 relative"
      >
        {/* File Menu */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('file')}
            className={`
              text-xs font-mono px-2 py-0.5
              ${activeMenu === 'file'
                ? 'bg-terminal-blue-light text-terminal-white'
                : 'text-terminal-blue-dark hover:bg-terminal-blue-light hover:text-terminal-white'
              }
            `}
          >
            File
          </button>
          {activeMenu === 'file' && (
            <div
              className="
                absolute left-0 top-full
                bg-terminal-gray border-2
                border-t-terminal-white border-l-terminal-white
                border-b-terminal-gray-dim border-r-terminal-gray-dim
                shadow-md min-w-[160px] z-50
              "
            >
              <MenuItem label="New Query" shortcut="Ctrl+N" onClick={handleNewQuery} />
              <MenuDivider />
              <MenuItem label="Run Query" shortcut="Ctrl+Enter" onClick={handleRunQuery} />
              <MenuDivider />
              <MenuItem label="Exit" shortcut="Alt+F4" disabled />
            </div>
          )}
        </div>

        {/* Edit Menu */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('edit')}
            className={`
              text-xs font-mono px-2 py-0.5
              ${activeMenu === 'edit'
                ? 'bg-terminal-blue-light text-terminal-white'
                : 'text-terminal-blue-dark hover:bg-terminal-blue-light hover:text-terminal-white'
              }
            `}
          >
            Edit
          </button>
          {activeMenu === 'edit' && (
            <div
              className="
                absolute left-0 top-full
                bg-terminal-gray border-2
                border-t-terminal-white border-l-terminal-white
                border-b-terminal-gray-dim border-r-terminal-gray-dim
                shadow-md min-w-[160px] z-50
              "
            >
              <MenuItem label="Undo" shortcut="Ctrl+Z" disabled />
              <MenuItem label="Redo" shortcut="Ctrl+Y" disabled />
              <MenuDivider />
              <MenuItem label="Cut" shortcut="Ctrl+X" disabled />
              <MenuItem label="Copy" shortcut="Ctrl+C" disabled />
              <MenuItem label="Paste" shortcut="Ctrl+V" disabled />
              <MenuDivider />
              <MenuItem label="Select All" shortcut="Ctrl+A" disabled />
            </div>
          )}
        </div>

        {/* View Menu */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('view')}
            className={`
              text-xs font-mono px-2 py-0.5
              ${activeMenu === 'view'
                ? 'bg-terminal-blue-light text-terminal-white'
                : 'text-terminal-blue-dark hover:bg-terminal-blue-light hover:text-terminal-white'
              }
            `}
          >
            View
          </button>
          {activeMenu === 'view' && (
            <div
              className="
                absolute left-0 top-full
                bg-terminal-gray border-2
                border-t-terminal-white border-l-terminal-white
                border-b-terminal-gray-dim border-r-terminal-gray-dim
                shadow-md min-w-[200px] z-50
              "
            >
              <MenuItem
                label="Examples"
                hasSubmenu
                submenuItems={
                  <>
                    {presetsByCategory.map((category) => (
                      <MenuItem
                        key={category.id}
                        label={`${category.name} (${category.presets.length})`}
                        hasSubmenu
                        submenuItems={
                          <>
                            {category.presets.map((preset) => (
                              <MenuItem
                                key={preset.id}
                                label={preset.name}
                                onClick={() => handlePresetSelect(preset)}
                              />
                            ))}
                          </>
                        }
                      />
                    ))}
                  </>
                }
              />
              <MenuDivider />
              <MenuItem label="SQL Blocks Panel" shortcut="F1" disabled />
              <MenuItem label="Visualizer Panel" shortcut="F2" disabled />
              <MenuItem label="Timeline Panel" shortcut="F3" disabled />
              <MenuDivider />
              <MenuItem label="Zoom In" shortcut="Ctrl++" disabled />
              <MenuItem label="Zoom Out" shortcut="Ctrl+-" disabled />
              <MenuItem label="Reset Zoom" shortcut="Ctrl+0" disabled />
            </div>
          )}
        </div>

        {/* Help Menu */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('help')}
            className={`
              text-xs font-mono px-2 py-0.5
              ${activeMenu === 'help'
                ? 'bg-terminal-blue-light text-terminal-white'
                : 'text-terminal-blue-dark hover:bg-terminal-blue-light hover:text-terminal-white'
              }
            `}
          >
            Help
          </button>
          {activeMenu === 'help' && (
            <div
              className="
                absolute left-0 top-full
                bg-terminal-gray border-2
                border-t-terminal-white border-l-terminal-white
                border-b-terminal-gray-dim border-r-terminal-gray-dim
                shadow-md min-w-[180px] z-50
              "
            >
              <MenuItem label="SQL Reference" shortcut="F1" disabled />
              <MenuItem label="Keyboard Shortcuts" disabled />
              <MenuDivider />
              <MenuItem label="About SQL Visualizer" disabled />
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden border-2 border-t-terminal-gray-dim border-l-terminal-gray-dim border-b-terminal-white border-r-terminal-white">
        {children}
      </main>

      {/* Status Bar */}
      <footer className="h-6 bg-terminal-gray border-t-2 border-terminal-white flex items-center px-2 flex-shrink-0">
        <div className="flex-1 border border-t-terminal-gray-dim border-l-terminal-gray-dim border-b-terminal-white border-r-terminal-white px-2 bg-terminal-gray">
          <span className="text-terminal-blue-dark text-xs font-mono">Ready</span>
        </div>
        <div className="w-32 border border-t-terminal-gray-dim border-l-terminal-gray-dim border-b-terminal-white border-r-terminal-white px-2 ml-1 bg-terminal-gray">
          <span className="text-terminal-blue-dark text-xs font-mono">v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}
