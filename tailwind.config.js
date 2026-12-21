/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        legal: {
          50: '#f0f5ff',
          100: '#e0ecff',
          500: '#2563eb',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#0f172a',
        },
      },
    },
  },
  plugins: [],
};
