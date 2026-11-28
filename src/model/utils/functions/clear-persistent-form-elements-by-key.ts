import { PersistenceAdapter } from '../../shared';
import { createPersistenceKey } from './create-persistence-key';
import { SessionStoragePersistenceAdapter } from '../classes';

export function clearPersistentFormElementsByKey(
  keys: string[],
  persistenceAdapter?: PersistenceAdapter,
): void {
  const adapter = persistenceAdapter ?? new SessionStoragePersistenceAdapter();
  for (const key of keys) {
    adapter.remove(createPersistenceKey(key));
  }
}
