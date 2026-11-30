import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Учебен списък',
    description: 'Малък списък със задачи за учене, винаги подръка.',
    permissions: ['storage'],
    icons: { 128: 'icon.png' },
  },
});
