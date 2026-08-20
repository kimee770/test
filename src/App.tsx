import { useState } from 'react';
import { MonoRoundedComposedChart } from '@/components/ui/mono-rounded-composed';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center justify-center gap-6 p-6 transition-colors ${
        isDark ? 'bg-black text-white' : 'bg-neutral-50 text-black'
      }`}
    >
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold tracking-tight">mono-rounded-composed</h1>
        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
            isDark ? 'border-white/20 hover:bg-white/10' : 'border-neutral-300 hover:bg-neutral-100'
          }`}
        >
          {isDark ? 'Switch to light' : 'Switch to dark'}
        </button>
      </div>

      <div className="w-full max-w-md">
        <MonoRoundedComposedChart theme={theme} />
      </div>
    </div>
  );
}
