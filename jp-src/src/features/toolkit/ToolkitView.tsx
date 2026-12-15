import { useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { EASE_OUT_EXPO, SPRING_PILL } from '../../lib/motion';
import { CountdownSection } from './CountdownSection';
import { EmailGeneratorSection } from './EmailGeneratorSection';
import { GearChecklistSection } from './GearChecklistSection';
import { BudgetCalcSection } from './BudgetCalcSection';
import { SyncPanelSection } from './SyncPanelSection';

export type ToolkitSubTab = 'deadlines' | 'emails' | 'gear' | 'budget';

const SUB_TABS: ReadonlyArray<{ id: ToolkitSubTab; label: string }> = [
  { id: 'deadlines', label: '搶票倒數' },
  { id: 'emails', label: '日文電郵' },
  { id: 'gear', label: '防寒清單' },
  { id: 'budget', label: '匯率與預算' },
];

const PANEL_ENTER_TRANSITION = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
};

export function ToolkitView() {
  const [activeSubTab, setActiveSubTab] = useState<ToolkitSubTab>('deadlines');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      {/* Quiet Sub-Tab Strip */}
      <LayoutGroup id="jp-toolkit-subtabs">
        <div
          role="tablist"
          aria-label="工具分類"
          className="flex items-center gap-5 sm:gap-8 border-b border-[var(--w-line)] overflow-x-auto no-scrollbar mb-6"
        >
          {SUB_TABS.map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`toolkit-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`toolkit-panel-${tab.id}`}
                data-toolkit-tab={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`relative shrink-0 min-h-[44px] py-2.5 text-[13px] sm:text-sm tracking-[0.03em] whitespace-nowrap cursor-pointer touch-manipulation select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)] ${
                  isActive
                    ? 'font-medium text-[var(--w-ink)]'
                    : 'font-normal text-[var(--w-sub)] hover:text-[var(--w-ink)]'
                }`}
              >
                <span>{tab.label}</span>
                {isActive ? (
                  <motion.span
                    layoutId="toolkit-subtab-underline"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-[var(--w-accent)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Active Tool Panel */}
      <motion.div
        key={activeSubTab}
        role="tabpanel"
        id={`toolkit-panel-${activeSubTab}`}
        aria-labelledby={`toolkit-tab-${activeSubTab}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={PANEL_ENTER_TRANSITION}
        className="min-w-0"
      >
        {activeSubTab === 'deadlines' && <CountdownSection />}
        {activeSubTab === 'emails' && <EmailGeneratorSection />}
        {activeSubTab === 'gear' && <GearChecklistSection />}
        {activeSubTab === 'budget' && <BudgetCalcSection />}
      </motion.div>

      {/* Compact Optional Two-Phone Cloud Sync Tucked at Bottom */}
      <SyncPanelSection />
    </div>
  );
}

export default ToolkitView;
