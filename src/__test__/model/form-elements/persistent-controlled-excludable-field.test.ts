import { describe, test, expect, afterEach, vi } from 'vitest';
import {
  clearAllPersistentFormElements,
  createPersistenceKey,
  PersistentControlledExcludableField,
  ExcludableField,
} from '../../../model';
import { FakePersistenceAdapter } from '../../../test-utils';

describe('PersistentControlledExcludableField', () => {
  afterEach(() => clearAllPersistentFormElements());

  test(`If a custom persistence adapter is provided, its value and exclude
  properties are set to the values read from the adapter.`, () => {
    const adapter = new FakePersistenceAdapter();
    const key = 'middleInitial';

    adapter.set(
      createPersistenceKey(key),
      JSON.stringify({ value: 'W', exclude: true }),
    );

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key,
      controller: middleName,
      persistenceAdapter: adapter,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.value).toBe('W');
    expect(middleInitial.state.exclude).toBe(true);
  });

  test(`If a custom persistence adapter is provided, the value in the adapter
  is updated when the state of its controller changes, and session storage is
  not used.`, () => {
    const adapter = new FakePersistenceAdapter();
    const key = 'middleInitial';

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
    });

    new PersistentControlledExcludableField({
      name: 'middleInitial',
      key,
      controller: middleName,
      persistenceAdapter: adapter,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    middleName.setValue('Nadia');
    middleName.setExclude(true);

    expect(JSON.parse(adapter.get(createPersistenceKey(key))!)).toEqual({
      value: 'N',
      exclude: true,
    });
    expect(sessionStorage.getItem(createPersistenceKey(key))).toBeNull();
  });

  test(`If its state has not yet been stored in session storage, its value 
  property is set to the result of the initFn.`, () => {
    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key: 'middleInitial',
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.value).toBe('S');
  });

  test(`If its state has not yet been stored in session storage, its exclude 
  property is set to the result of the initFn.`, () => {
    const excludeByDefault = true;

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
      excludeByDefault,
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key: 'middleInitial',
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.exclude).toBe(excludeByDefault);
  });

  test(`If its state has been stored in session storage, its value property 
  is set to the value read from storage.`, () => {
    const key = 'middleInitial';
    const storedValue = 'W';

    sessionStorage.setItem(
      createPersistenceKey(key),
      JSON.stringify({ value: storedValue, exclude: false }),
    );

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key: 'middleInitial',
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.value).toBe(storedValue);
  });

  test(`If its state has been stored in session storage, its exclude property
  is set to the value read from storage.`, () => {
    const key = 'middleInitial';
    const excludeByDefault = false;

    sessionStorage.setItem(
      createPersistenceKey(key),
      JSON.stringify({ value: '', exclude: !excludeByDefault }),
    );

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
      excludeByDefault,
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key: 'middleInitial',
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.exclude).toBe(!excludeByDefault);
  });

  test(`When its value property is updated, the value in session storage is
  updated.`, () => {
    const key = 'middleInitial';

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
    });

    new PersistentControlledExcludableField({
      name: 'middleInitial',
      key,
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    middleName.setValue('Nadia');
    expect(
      JSON.parse(sessionStorage.getItem(createPersistenceKey(key))!).value,
    ).toBe('N');
  });

  test(`When its exclude property is updated, the value in session storage is
  updated.`, () => {
    const key = 'middleInitial';
    const excludeByDefault = false;

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
      excludeByDefault,
    });

    new PersistentControlledExcludableField({
      name: 'middleInitial',
      key,
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    middleName.setExclude(!excludeByDefault);
    expect(
      JSON.parse(sessionStorage.getItem(createPersistenceKey(key))!).exclude,
    ).toBe(!excludeByDefault);
  });

  test(`When reset() is called, its value property is set to the result of the
  initFn, not the value stored in session storage.`, () => {
    const key = 'middleInitial';
    const storedValue = 'W';

    sessionStorage.setItem(
      createPersistenceKey(key),
      JSON.stringify({ value: storedValue, exclude: false }),
    );

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key: 'middleInitial',
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.value).toBe(storedValue);

    middleInitial.reset();
    expect(middleInitial.state.value).toBe('S');
  });

  test(`When reset() is called, its exclude property is set to the result of the
  initFn, not the value stored in session storage.`, () => {
    const key = 'middleInitial';
    const excludeByDefault = false;

    sessionStorage.setItem(
      createPersistenceKey(key),
      JSON.stringify({ value: '', exclude: !excludeByDefault }),
    );

    const middleName = new ExcludableField({
      name: 'middleName',
      defaultValue: 'Sally',
      excludeByDefault,
    });

    const middleInitial = new PersistentControlledExcludableField({
      name: 'middleInitial',
      key: 'middleInitial',
      controller: middleName,
      initFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: (controllerState): { value: string; exclude: boolean } => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(middleInitial.state.exclude).toBe(!excludeByDefault);

    middleInitial.reset();
    expect(middleInitial.state.exclude).toBe(excludeByDefault);
  });

  test(`sessionStorage is not accessed in the constructor if window is 
  undefined.`, () => {
    const temp = window;
    window = undefined as any;
    /* 
      Here, the prototype of sessionStorage must be spied on to actually 
      check whether or not the getItem method was called because of the way
      the storage APIs are implemented in jsdom.
    */
    const spy = vi.spyOn(Object.getPrototypeOf(sessionStorage), 'getItem');

    const controller = new ExcludableField({
      name: 'firstName',
      defaultValue: 'John',
    });

    new PersistentControlledExcludableField({
      name: 'firstInitial',
      key: 'firstInitial',
      controller,
      initFn: controllerState => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
      controlFn: controllerState => {
        return {
          value: controllerState.value ? controllerState.value[0] : '',
          exclude: controllerState.exclude,
        };
      },
    });

    expect(spy).not.toHaveBeenCalled();
    window = temp;
    spy.mockRestore();
  });
});
