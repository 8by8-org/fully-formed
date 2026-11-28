import { describe, test, expect, afterEach, vi } from 'vitest';
import {
  FormFactory,
  PersistentExcludableSubFormTemplate,
  clearAllPersistentFormElements,
  createPersistenceKey,
} from '../../../model';
import { FakePersistenceAdapter } from '../../../test-utils';

describe('AbstractPersistentExcludableSubForm', () => {
  afterEach(() => clearAllPersistentFormElements());

  test(`If a custom persistence adapter is provided, its exclude property is
  set to the value read from the adapter.`, () => {
    const adapter = new FakePersistenceAdapter();
    const key = 'excludedByDefault';
    const excludeByDefault = true;

    adapter.set(
      createPersistenceKey(key),
      JSON.stringify({ exclude: !excludeByDefault }),
    );

    const Form = FormFactory.createPersistentExcludableSubForm(
      class FormTemplate extends PersistentExcludableSubFormTemplate {
        public readonly name = 'excludedByDefault';
        public readonly key = key;
        public readonly fields = [];
        public readonly excludeByDefault = excludeByDefault;
        public readonly persistenceAdapter = adapter;
      },
    );

    const form = new Form();
    expect(form.state.exclude).toBe(!excludeByDefault);
  });

  test(`If a custom persistence adapter is provided, the value in the adapter
  is updated when its exclude property is updated, and session storage is not
  used.`, () => {
    const adapter = new FakePersistenceAdapter();
    const key = 'excludedByDefault';

    const Form = FormFactory.createPersistentExcludableSubForm(
      class FormTemplate extends PersistentExcludableSubFormTemplate {
        public readonly name = 'excludedByDefault';
        public readonly key = key;
        public readonly fields = [];
        public readonly excludeByDefault = false;
        public readonly persistenceAdapter = adapter;
      },
    );

    const form = new Form();
    form.setExclude(true);

    expect(JSON.parse(adapter.get(createPersistenceKey(key))!).exclude).toBe(
      true,
    );
    expect(sessionStorage.getItem(createPersistenceKey(key))).toBeNull();
  });

  test(`If its state has not yet been stored in session storage, its exclude 
  property becomes exclude by default.`, () => {
    const ExcludedByDefault = FormFactory.createPersistentExcludableSubForm(
      class ExcludedByDefault extends PersistentExcludableSubFormTemplate {
        public readonly name = 'excludedByDefault';
        public readonly key = 'excludedByDefault';
        public readonly fields = [];
        public readonly excludeByDefault = true;
      },
    );

    const excludedByDefault = new ExcludedByDefault();
    expect(excludedByDefault.state.exclude).toBe(true);

    const IncludedByDefault = FormFactory.createPersistentExcludableSubForm(
      class IncludedByDefault extends PersistentExcludableSubFormTemplate {
        public readonly name = 'includedByDefault';
        public readonly key = 'includedByDefault';
        public readonly fields = [];
        public readonly excludeByDefault = false;
      },
    );

    const includedByDefault = new IncludedByDefault();
    expect(includedByDefault.state.exclude).toBe(false);

    const ImplicitlyIncluded = FormFactory.createPersistentExcludableSubForm(
      class ImplicitlyIncluded extends PersistentExcludableSubFormTemplate {
        public readonly name = 'implicitlyIncluded';
        public readonly key = 'implicitlyIncluded';
        public readonly fields = [];
      },
    );

    const implicitlyIncluded = new ImplicitlyIncluded();
    expect(implicitlyIncluded.state.exclude).toBe(false);
  });

  test(`If its state has been stored in session storage, its exclude property 
  is set to the value read from storage.`, () => {
    const excludeByDefault = true;
    const key = 'excludedByDefault';

    const Form = FormFactory.createPersistentExcludableSubForm(
      class FormTemplate extends PersistentExcludableSubFormTemplate {
        public readonly name = 'excludedByDefault';
        public readonly key = key;
        public readonly fields = [];
        public readonly excludeByDefault = excludeByDefault;
      },
    );

    sessionStorage.setItem(
      createPersistenceKey(key),
      JSON.stringify({ exclude: !excludeByDefault }),
    );
    const form = new Form();
    expect(form.state.exclude).toBe(!excludeByDefault);
  });

  test(`When its exclude property is updated, the value in session storage is 
  updated.`, () => {
    const excludeByDefault = false;
    const key = 'excludedByDefault';

    const Form = FormFactory.createPersistentExcludableSubForm(
      class FormTemplate extends PersistentExcludableSubFormTemplate {
        public readonly name = 'excludedByDefault';
        public readonly key = key;
        public readonly fields = [];
        public readonly excludeByDefault = excludeByDefault;
      },
    );

    const form = new Form();
    expect(form.state.exclude).toBe(excludeByDefault);

    form.setExclude(!excludeByDefault);
    expect(
      JSON.parse(sessionStorage.getItem(createPersistenceKey(key))!).exclude,
    ).toBe(!excludeByDefault);
  });

  test(`When reset() is called, its exclude property is set to excludeByDefault,
  not the value stored in session storage.`, () => {
    const excludeByDefault = false;
    const key = 'excludedByDefault';

    const Form = FormFactory.createPersistentExcludableSubForm(
      class FormTemplate extends PersistentExcludableSubFormTemplate {
        public readonly name = 'excludedByDefault';
        public readonly key = key;
        public readonly fields = [];
        public readonly excludeByDefault = excludeByDefault;
      },
    );

    sessionStorage.setItem(
      createPersistenceKey(key),
      JSON.stringify({ exclude: !excludeByDefault }),
    );

    const form = new Form();
    expect(form.state.exclude).toBe(!excludeByDefault);

    form.reset();
    expect(form.state.exclude).toBe(excludeByDefault);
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
    const Form = FormFactory.createPersistentExcludableSubForm(
      class FormTemplate extends PersistentExcludableSubFormTemplate {
        public readonly name = '';
        public readonly key = '';
        public readonly fields = [];
      },
    );
    new Form();
    expect(spy).not.toHaveBeenCalled();
    window = temp;
    spy.mockRestore();
  });
});
