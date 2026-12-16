import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'memorizer-offline',
      apply: 'build',
      writeBundle({ dir }, bundle) {
        if (!dir) throw new Error('Missing build directory');
        const assets = Object.keys(bundle).filter((name) => !name.endsWith('.map'));
        const hash = createHash('sha256');
        for (const name of assets) hash.update(readFileSync(join(dir, name)));
        const worker = readFileSync('sw.js', 'utf8')
          .replace('__REVISION__', hash.digest('hex').slice(0, 16))
          .replace('__BUILD_ASSETS__', JSON.stringify(assets));
        writeFileSync(join(dir, 'sw.js'), worker);
      },
    },
  ],
  base: './',
});
