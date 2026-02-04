import { memo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SQL_PRESETS, PRESET_CATEGORIES, type SQLPreset } from '@/constants/sql-presets';

interface PresetSelectorProps {
  onSelect: (sql: string) => void;
}

export const PresetSelector = memo(function PresetSelector({ onSelect }: PresetSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<SQLPreset['category']>('basic');
  const [isExpanded, setIsExpanded] = useState(true);

  const filteredPresets = SQL_PRESETS.filter((p) => p.category === activeCategory);

  const handlePresetClick = useCallback(
    (preset: SQLPreset) => {
      onSelect(preset.sql);
    },
    [onSelect]
  );

  const categoryColors: Record<SQLPreset['category'], string> = {
    basic: 'text-terminal-success border-terminal-success',
    intermediate: 'text-terminal-highlight border-terminal-highlight',
    advanced: 'text-terminal-accent border-terminal-accent',
    expert: 'text-terminal-error border-terminal-error',
  };

  const categoryBgColors: Record<SQLPreset['category'], string> = {
    basic: 'bg-terminal-success/20',
    intermediate: 'bg-terminal-highlight/20',
    advanced: 'bg-terminal-accent/20',
    expert: 'bg-terminal-error/20',
  };

  return (
    <div className="border-b border-terminal-gray bg-terminal-blue">
      {/* Header with toggle */}
      <div className="flex items-center justify-between px-2 py-1 border-b border-terminal-gray/50">
        <span className="text-terminal-white font-mono text-xs font-bold">
          DS Interview Examples
        </span>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-terminal-gray hover:text-terminal-white text-xs font-mono px-2"
        >
          [{isExpanded ? '-' : '+'}]
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {/* Category Tabs */}
            <div className="flex border-b border-terminal-gray/30">
              {PRESET_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id as SQLPreset['category'])}
                  className={`
                    flex-1 px-2 py-1.5 text-xs font-mono transition-colors
                    border-b-2 -mb-px
                    ${
                      activeCategory === cat.id
                        ? categoryColors[cat.id as SQLPreset['category']]
                        : 'text-terminal-gray border-transparent hover:text-terminal-white'
                    }
                  `}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Preset List */}
            <div className="max-h-32 overflow-y-auto">
              <div className="grid grid-cols-2 gap-1 p-1">
                {filteredPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handlePresetClick(preset)}
                    className={`
                      text-left px-2 py-1.5 text-xs font-mono
                      border border-terminal-gray/30 rounded
                      hover:border-terminal-white/50
                      transition-all duration-150
                      ${categoryBgColors[preset.category]}
                    `}
                    title={preset.description}
                  >
                    <div className={`font-bold truncate ${categoryColors[preset.category].split(' ')[0]}`}>
                      {preset.name}
                    </div>
                    <div className="text-terminal-gray truncate text-[10px]">
                      {preset.concepts.slice(0, 3).join(', ')}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
