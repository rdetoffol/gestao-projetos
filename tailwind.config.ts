import type { Config } from 'tailwindcss'
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: {
      primary: '#004ac6', 'primary-container': '#2563eb', 'on-primary': '#ffffff', 'on-primary-container': '#eeefff', 'primary-fixed': '#dbe1ff', 'primary-fixed-dim': '#b4c5ff', 'on-primary-fixed': '#00174b', 'on-primary-fixed-variant': '#003ea8',
      secondary: '#006c49', 'secondary-container': '#6cf8bb', 'on-secondary': '#ffffff', 'on-secondary-container': '#00714d', 'secondary-fixed': '#6ffbbe', 'on-secondary-fixed': '#002113',
      tertiary: '#784b00', 'tertiary-container': '#996100', 'on-tertiary': '#ffffff', 'tertiary-fixed': '#ffddb8', 'tertiary-fixed-dim': '#ffb95f', 'on-tertiary-fixed-variant': '#653e00',
      error: '#ba1a1a', 'error-container': '#ffdad6', 'on-error': '#ffffff', 'on-error-container': '#93000a',
      surface: '#f8f9ff', 'surface-bright': '#f8f9ff', 'surface-dim': '#cbdbf5', 'surface-variant': '#d3e4fe',
      'surface-container-lowest': '#ffffff', 'surface-container-low': '#eff4ff', 'surface-container': '#e5eeff', 'surface-container-high': '#dce9ff', 'surface-container-highest': '#d3e4fe',
      'on-surface': '#0b1c30', 'on-surface-variant': '#434655', outline: '#737686', 'outline-variant': '#c3c6d7', 'inverse-surface': '#213145', 'inverse-on-surface': '#eaf1ff',
    },
    fontFamily: { sans: ['Inter', 'sans-serif'], headline: ['Plus Jakarta Sans', 'sans-serif'] },
  } },
} satisfies Config
