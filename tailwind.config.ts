import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: 'var(--color-paper)',
        'paper-2': 'var(--color-paper-2)',
        'paper-3': 'var(--color-paper-3)',
        ink: {
          DEFAULT: 'var(--color-ink)',
          '2': 'var(--color-ink-2)',
        },
        muted: 'var(--color-muted)',
        rule: 'var(--color-rule)',
        'rule-2': 'var(--color-rule-2)',
        graphite: {
          DEFAULT: 'var(--color-graphite)',
          '2': 'var(--color-graphite-2)',
          ink: 'var(--color-graphite-ink)',
          muted: 'var(--color-graphite-muted)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          '2': 'var(--color-accent-2)',
          wash: 'var(--color-accent-wash)',
          ink: 'var(--color-accent-ink)',
          deep: 'var(--color-accent-deep)',
          edge: 'var(--color-accent-edge)',
        },
        'key-face': 'var(--color-key-face)',
        'key-edge': 'var(--color-key-edge)',
        success: 'var(--color-success)',
        danger: 'var(--color-error)',
        warning: 'var(--color-error)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-body)'],
        mono: ['var(--font-outlier)'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        input: 'var(--radius-input)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        key: 'var(--shadow-key)',
        'key-accent': 'var(--shadow-key-accent)',
        'key-press': 'var(--shadow-key-press)',
      },
    },
  },
  plugins: [],
}
export default config
