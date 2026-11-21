import { PERSISTENCE_KEY_PREFIX } from '../../constants';
import { PersistenceAdapter } from '../../shared';
import { SessionStoragePersistenceAdapter } from '../classes';

export function clearAllPersistentFormElements(
  persistenceAdapter?: PersistenceAdapter,
): void {
  const adapter = persistenceAdapter ?? new SessionStoragePersistenceAdapter();
  const keys = adapter.keys();
  for (const key of keys) {
    if (key.startsWith(PERSISTENCE_KEY_PREFIX)) {
      adapter.remove(key);
    }
  }
}
