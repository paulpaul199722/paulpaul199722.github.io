import { useTripStore } from '../../context/TripStore';

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { state, setTheme } = useTripStore();
  const isNocturne = state.theme === 'nocturne';
  const nextTheme = isNocturne ? 'washi' : 'nocturne';

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={
        isNocturne
          ? '切換至和紙淺色主題（目前為夜雪）'
          : '切換至夜雪深色主題（目前為和紙）'
      }
      title={isNocturne ? '切換至和紙墨韻' : '切換至銀山夜雪'}
      data-theme-toggle={state.theme}
      className={`inline-flex min-h-[36px] min-w-[44px] items-center justify-center rounded-full px-2 text-xs tracking-[0.06em] cursor-pointer transition-colors duration-150 select-none text-[var(--w-sub)] hover:text-[var(--w-ink)] active:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)] ${className}`.trim()}
    >
      {isNocturne ? '和紙' : '夜雪'}
    </button>
  );
}

export default ThemeToggle;
