# MonoCharts App

A minimal Vite + React + TypeScript + Tailwind CSS v4 project that vendors the
**`mono-rounded-composed`** chart from
[Subhan-code/Monocharts](https://github.com/Subhan-code/Monocharts).

> The upstream `npx @subhanhq/amicro@latest add <component>` CLI does not ship a
> `bin` in the published npm package, and the `mono-*` charts are not part of the
> shadcn registry either — they live only as source in the Monocharts repo. So the
> component is vendored directly into `src/components/ui/`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # typecheck + production build
```

## What's included

| File | Purpose |
| :--- | :--- |
| `src/components/ui/mono-rounded-composed.tsx` | The `MonoRoundedComposedChart` component (composed bar + spline). |
| `src/components/ui/recharts-tooltip.tsx` | `DitherChartTooltipContent` — the tooltip dependency it needs. |
| `src/App.tsx` | Demo page with a dark/light theme toggle. |

## Usage

```tsx
import { MonoRoundedComposedChart } from '@/components/ui/mono-rounded-composed';

export default function Demo() {
  return <MonoRoundedComposedChart theme="dark" />;
}
```

Props: `theme?: 'dark' | 'light'` (default `'dark'`), `compact?: boolean`.

## Requirements

- Node.js 18+
- React 19, recharts 3, Tailwind CSS v4
