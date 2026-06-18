import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');

export class JsonRepository<T extends { id: string }> {
  private filePath: string;

  constructor(private fileName: string) {
    this.filePath = path.join(DATA_DIR, `${fileName}.json`);
  }

  async getAll(): Promise<T[]> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(data) as T[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  async getById(id: string): Promise<T | undefined> {
    const items = await this.getAll();
    return items.find(item => item.id === id);
  }

  async create(item: Omit<T, 'id'> & Partial<T>): Promise<T> {
    const items = await this.getAll();
    const newItem = {
      ...item,
      id: item.id || this.generateId(),
    } as T;
    items.push(newItem);
    await this.backupAndWrite(items);
    return newItem;
  }

  async update(id: string, updates: Partial<T>): Promise<T | undefined> {
    const items = await this.getAll();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return undefined;
    items[index] = { ...items[index], ...updates, id } as T;
    await this.backupAndWrite(items);
    return items[index];
  }

  async delete(id: string): Promise<boolean> {
    const items = await this.getAll();
    const filtered = items.filter(item => item.id !== id);
    if (filtered.length === items.length) return false;
    await this.backupAndWrite(filtered);
    return true;
  }

  private async backupAndWrite(items: T[]): Promise<void> {
    try {
      const backupPath = `${this.filePath}.bak`;
      const currentData = await fs.readFile(this.filePath, 'utf-8').catch(() => null);
      if (currentData) {
        await fs.writeFile(backupPath, currentData);
      }
    } catch (e) {
      // Backup is optional, continue even if it fails
    }
    await fs.writeFile(this.filePath, JSON.stringify(items, null, 2), 'utf-8');
  }

  private generateId(): string {
    return `${this.fileName.slice(0, 1)}${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
  }
}
