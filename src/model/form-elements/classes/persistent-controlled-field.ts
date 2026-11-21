import {
  ControlledField,
  type ControlledFieldConstructorParams,
} from './controlled-field';
import {
  createPersistenceKey,
  SessionStoragePersistenceAdapter,
} from '../../utils';
import type { Stateful } from '../../shared';
import { PersistenceAdapter } from '../../shared';

type PersistentControlledFieldConstructorParams<
  T extends string,
  S,
  U extends Stateful,
  V extends boolean,
> = ControlledFieldConstructorParams<T, S, U, V> & {
  key: string;
  persistenceAdapter?: PersistenceAdapter;
};

export class PersistentControlledField<
  T extends string,
  S,
  U extends Stateful,
  V extends boolean = false,
> extends ControlledField<T, S, U, V> {
  public constructor(
    params: PersistentControlledFieldConstructorParams<T, S, U, V>,
  ) {
    const adapter =
      params.persistenceAdapter ?? new SessionStoragePersistenceAdapter();
    let initFn = params.initFn;
    const key = createPersistenceKey(params.key);

    /* 
      check if window is undefined to ensure that sessionStorage is only 
      accessed client-side, i.e. not during server-side rendering.
    */
    if (typeof window !== 'undefined') {
      const storedState = adapter.get(key);

      if (storedState !== null) {
        const parsedState = JSON.parse(storedState);
        const storedValue = parsedState.value as S;
        initFn = (): S => storedValue;
      }
    }

    super({
      ...params,
      initFn,
    });

    /*
      Set initFn to the function passed in as an argument so that reset() works 
      as expected.
    */
    this.initFn = params.initFn;

    this.subscribeToState(({ value, didPropertyChange }) => {
      /* istanbul ignore else -- @preserve */
      if (didPropertyChange('value')) {
        const stringifiedState = JSON.stringify({ value });
        adapter.set(key, stringifiedState);
      }
    });
  }
}
