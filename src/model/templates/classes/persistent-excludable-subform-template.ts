import { SubFormTemplate } from './subform-template';
import type { PersistenceAdapter } from '../../shared';

export abstract class PersistentExcludableSubFormTemplate extends SubFormTemplate {
  public abstract key: string;
  public excludeByDefault?: boolean;
  public persistenceAdapter?: PersistenceAdapter;
}
