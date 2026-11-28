import { PersistenceAdapter } from '../../shared';

export class SessionStoragePersistenceAdapter implements PersistenceAdapter {
  keys(): string[] {
    if (typeof window === 'undefined') return [];
    return Object.keys(sessionStorage);
  }
  get(key: string): string | null {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem(key);
  }
  set(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    sessionStorage.setItem(key, value);
  }
  remove(key: string): void {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(key);
  }
}
