import fs from 'node:fs/promises';

export function createJsonStore(filePath) {
  return {
    async read() {
      const raw = await fs.readFile(filePath, 'utf8');
      return JSON.parse(raw);
    },
    async write(payload) {
      const serialized = `${JSON.stringify(payload, null, 2)}\n`;
      await fs.writeFile(filePath, serialized, 'utf8');
    },
  };
}
