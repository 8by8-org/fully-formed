import { Field, type FieldConstructorParams } from './field';
import { createPersistenceKey } from '../../utils';
import { PersistenceAdapter } from '../../shared';
import { SessionStoragePersistenceAdapter } from '../../utils';

type PersistentFieldConstructorParams<
  T extends string,
  U,
  V extends boolean,
> = FieldConstructorParams<T, U, V> & {
  key: string;
  persistenceAdapter?: PersistenceAdapter;
};

export class PersistentField<
  T extends string,
  U,
  V extends boolean = false,
> extends Field<T, U, V> {
  public constructor(params: PersistentFieldConstructorParams<T, U, V>) {
    const adapter =
      params.persistenceAdapter ?? new SessionStoragePersistenceAdapter();
    let defaultValue = params.defaultValue;
    const key = createPersistenceKey(params.key);

    if (typeof window !== 'undefined') {
      const storedState = adapter.get(key);

      if (storedState !== null) {
        const parsedState = JSON.parse(storedState);
        defaultValue = parsedState.value;
      }
    }

    super({
      ...params,
      defaultValue,
    });

    /*
      Set the default value to the received default so that reset() works as
      expected.
    */
    this.defaultValue = params.defaultValue;

    this.subscribeToState(({ value, didPropertyChange }) => {
      /* istanbul ignore else -- @preserve */
      if (didPropertyChange('value')) {
        const stringifiedState = JSON.stringify({ value });
        adapter.set(key, stringifiedState);
      }
    });
  }
}
