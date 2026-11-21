import { PersistenceAdapter } from '../../shared';

export class SessionStoragePersistenceAdapter implements PersistenceAdapter {
  keys(): string[] {
    return Object.keys(sessionStorage);
  }
  get(key: string): string | null {
    return sessionStorage.getItem(key);
  }
  set(key: string, value: string): void {
    sessionStorage.setItem(key, value);
  }
  remove(key: string): void {
    sessionStorage.removeItem(key);
  }
}
