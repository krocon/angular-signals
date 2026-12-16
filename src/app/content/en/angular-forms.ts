import { EnMap } from './types';

export const EN_ANGULAR_FORMS: EnMap = {
  form: {
    summary: 'Creates a type-safe field tree (FieldTree) with reactive validation and state signals on top of a writable model signal.',
    purpose: [
      '`form()` does not maintain a separate copy of your data – it wraps a `FieldTree` directly around your existing `WritableSignal`. Every user edit via `[formField]` writes straight to the model signal, and vice versa.',
      'Optionally pass a schema function (or reusable `schema()`) as the second argument to attach rules such as `required`, `email`, `min`, `max`, `minLength`, or `minDate` to type-safe paths.',
    ],
    signatureLabels: ['Without schema', 'With schema or options', 'With schema and options'],
    params: {
      model: 'The source writable signal holding the form data (single source of truth).',
      schema: 'Schema function or reusable `Schema` binding validators and logic to field paths.',
      options: 'Options such as `injector`, `name`, or `submission` (for `[formRoot]`).',
    },
    returns: 'Tree mirroring the shape of the model. Calling a node as a function (`f()` or `f.email()`) returns its `FieldState` with `value`, `valid`, `invalid`, `touched`, `dirty`, `errors`, and `reset()`.',
    inputs: {
      model: 'Writable form data model.',
      '[formField]': 'Binds native controls (text, email, number, date, checkbox) to a `FieldTree` node.',
    },
    outputs: {
      'regForm().valid()': 'Overall validity of the form.',
      'regForm().errorSummary()': 'All active validation errors across the entire tree.',
      'model()': 'Live updated model signal.',
    },
    whenUseful: [
      'For all new Angular forms – full type safety from model to template without `FormGroup` boilerplate.',
      'When form state feeds directly into other signals such as `computed`, `resource`, or services.',
    ],
    onChange:
      'Editing a control updates the field’s `controlValue()` and `value()` as well as the original `model` signal directly. All validators and derived states (`valid`, `invalid`, `dirty`, `errors`, `errorSummary`) recompute automatically.',
    pitfalls: [
      'Double invocation in templates and code: `f.email` is the `FieldTree` node, `f.email()` returns its `FieldState`, and `f.email().errors()` reads the error signal.',
      '`required()` treats `null`, `undefined`, `\'\'`, `false` (checkbox!), and non-finite numbers (`NaN`) as empty – but `0` and the empty array `[]` are considered **non-empty** (use `minLength()` for arrays).',
      '`minDate()`/`maxDate()` with `<input type="date">`: the value is a `Date` at midnight UTC (e.g. `new Date(\'2026-06-01\')`). A local `new Date(2026, 5, 1)` shifts by time zone and can make the limit date itself invalid.',
      'Never mutate objects inside `model` in place: always write a new reference via `model.update(m => ({ ...m, name: \'Ada\' }))` or via `f.name().value.set(\'Ada\')`.',
      '`form()` requires an injection context (field initializer or constructor) or `{ injector }`.',
    ],
    comparison: [
      {
        title: 'FormGroup & FormControl',
        text: 'Reactive Forms duplicates the model inside control instances and exposes updates via RxJS streams. `form()` keeps one `WritableSignal` as source of truth and exposes every state synchronously as signals.',
      },
    ],
    tags: ['signal forms', 'FormField', 'FieldTree', 'FieldState', 'required', 'email', 'minDate', 'validation'],
    compatStatement: '`form`, `FormField`, and the standard validators (`required`, `email`, `min`, `max`, `minDate`, …) carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, email, form, max, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-registration',
  imports: [FormField],
  templateUrl: './registration.html',
})
export class Registration {
  readonly model = signal({
    name: '',
    email: '',
    seats: 2,
    accepted: false,
  });

  readonly regForm = form(this.model, p => {
    required(p.name, { message: 'Please enter a name.' });
    required(p.email, { message: 'Email is required.' });
    email(p.email, { message: 'Please enter a valid email address.' });
    min(p.seats, 1, { message: 'At least 1 seat.' });
    max(p.seats, 10, { message: 'At most 10 seats.' });
    required(p.accepted, { message: 'Please accept the terms.' });
  });
}`,
      html: `<label for="reg-name">Name</label>
<input id="reg-name" type="text" [formField]="regForm.name"
       [attr.aria-invalid]="regForm.name().touched() && regForm.name().invalid() ? 'true' : 'false'">
@if (regForm.name().touched() && regForm.name().invalid()) {
  <p>{{ regForm.name().errors()[0].message }}</p>
}

<label for="reg-email">Email</label>
<input id="reg-email" type="email" [formField]="regForm.email">

<label for="reg-seats">Seats (1–10)</label>
<input id="reg-seats" type="number" [formField]="regForm.seats">

<label><input type="checkbox" [formField]="regForm.accepted"> Accept terms</label>

<p>Valid: {{ regForm().valid() }} · Dirty: {{ regForm().dirty() }}</p>`,
    },
  },

  applyEach: {
    summary: 'Applies a schema to every item of an array or object collection – paired with schema() and apply() for nested forms.',
    purpose: [
      'Real-world forms consist of nested objects (such as a shipping address) and dynamic lists (such as order line items). `schema()` defines reusable rule sets that are cached per form.',
      '`apply(path, subSchema)` attaches a schema to a nested object; `applyEach(path, itemSchema)` automatically binds it to every current and future array element, including `index()` on `ItemFieldContext`.',
    ],
    signatureLabels: ['For array paths', 'For object collections', 'Sub-schema & reusable schema'],
    params: {
      path: 'Target path pointing to an array field (for `applyEach`) or a nested object (for `apply`).',
      schema: 'A `Schema` created with `schema()`, or an inline schema function.',
    },
    returns: 'Registers the rules declaratively on the enclosing schema. The `FieldTree` automatically mirrors added and removed array items.',
    inputs: {
      'order.address': 'Nested sub-object validated via `apply(p.address, addressSchema)`.',
      'order.items': 'Dynamic array where each item is validated via `applyEach(p.items, itemSchema)`.',
    },
    outputs: {
      'orderForm().valid()': 'Aggregated validity across the address and all items.',
      'orderForm().errorSummary()': 'All errors including nested child fields and list items.',
      'total()': 'Derived total computed straight from the model signal via `computed()`.',
    },
    whenUseful: [
      'Dynamic collections such as invoice line items, attendees, tags, or multiple addresses.',
      'Reusable sub-schemas (e.g. `addressSchema` shared between shipping and billing) instead of duplicated validators.',
    ],
    onChange:
      'Replacing the array in the model signal (adding or removing an element) automatically updates the `FieldTree` children and applies the `applyEach` schema to new items immediately.',
    pitfalls: [
      'Never mutate arrays in the model signal with `push()` or `splice()` – always assign a new array reference via `model.update(m => ({ ...m, items: [...m.items, item] }))`.',
      '`required(p.items)` does **not** fail on an empty array `[]`, because `[]` counts as non-empty. Always use `minLength(p.items, 1)` to require at least one element.',
      '`orderForm().errors()` only contains errors directly on the root node. Errors from nested objects and array items live on their child fields and are aggregated in `orderForm().errorSummary()`.',
      'The schema function passed to `schema(fn)` or `form(model, fn)` is **non-reactive** – it runs once to wire rules. Put dynamic conditions inside `when` or `applyWhen`.',
    ],
    comparison: [
      {
        title: 'FormArray & nested FormGroup',
        text: 'With Reactive Forms, adding a row means manually pushing a `new FormGroup(...)` with all validators into a `FormArray`. With Signal Forms you just append a plain object to the model signal and `applyEach` takes care of the rest.',
      },
    ],
    tags: ['nested', 'array', 'list', 'schema', 'apply', 'FormArray', 'dynamic'],
    compatStatement: '`applyEach`, `apply`, and `schema` carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, computed, signal } from '@angular/core';
import { FormField, apply, applyEach, form, min, minLength, required, schema } from '@angular/forms/signals';

interface Address { street: string; city: string; }
interface Item { title: string; qty: number; price: number; }

const addressSchema = schema<Address>(p => {
  required(p.street, { message: 'Street is required.' });
  required(p.city, { message: 'City is required.' });
});

const itemSchema = schema<Item>(p => {
  required(p.title, { message: 'Title is required.' });
  min(p.qty, 1, { message: 'Quantity must be at least 1.' });
});

@Component({ selector: 'app-order', imports: [FormField], templateUrl: './order.html' })
export class Order {
  readonly model = signal({
    address: { street: '42 Main St', city: 'Berlin' },
    items: [{ title: 'Workshop Ticket', qty: 2, price: 49 }],
  });

  readonly orderForm = form(this.model, p => {
    apply(p.address, addressSchema);
    minLength(p.items, 1, { message: 'At least one item is required.' });
    applyEach(p.items, itemSchema);
  });

  readonly total = computed(() =>
    this.model().items.reduce((sum, i) => sum + i.qty * i.price, 0),
  );

  addItem() {
    this.model.update(m => ({ ...m, items: [...m.items, { title: '', qty: 1, price: 25 }] }));
  }

  removeItem(index: number) {
    this.model.update(m => ({ ...m, items: m.items.filter((_, i) => i !== index) }));
  }
}`,
      html: `<fieldset>
  <legend>Shipping address</legend>
  <input [formField]="orderForm.address.street" placeholder="Street">
  <input [formField]="orderForm.address.city" placeholder="City">
</fieldset>

@for (item of orderForm.items; track $index) {
  <div>
    <input [formField]="item.title" placeholder="Item">
    <input type="number" [formField]="item.qty">
    <button type="button" (click)="removeItem($index)">Remove</button>
  </div>
}
<button type="button" (click)="addItem()">+ Add item</button>
<p>Total: €{{ total() }} · Errors: {{ orderForm().errorSummary().length }}</p>`,
    },
  },

  applyWhen: {
    summary: 'Conditionally activates sub-schemas based on reactive form state – alongside disabled, hidden, and readonly.',
    purpose: [
      'Dynamic forms often enable rules only in specific modes (e.g. shipping address only for delivery, VAT ID only for business customers). `applyWhen()` toggles an entire schema reactively; `applyWhenValue()` also narrows the TypeScript type via a type guard.',
      'With `disabled()`, `hidden()`, and `readonly()`, you declaratively control field availability – including human-readable explanations exposed via `disabledReasons()`.',
    ],
    signatureLabels: ['Conditional schema (with FieldContext)', 'Conditional schema with type narrowing', 'Availability rules (disabled / hidden / readonly)'],
    params: {
      path: 'Target path to apply the conditional schema or rule to.',
      logic: 'Reactive function receiving `FieldContext` (`value`, `valueOf`, `stateOf`).',
      schema: 'Schema applied only while `logic` returns `true`.',
      'config.when': 'Condition for `disabled`/`hidden`/`readonly`. For `disabled`, returning a non-empty `string` directly creates a `DisabledReason`.',
    },
    returns: 'Binds reactive logic to the field tree; states are exposed as `disabled()`, `disabledReasons()`, `hidden()`, and `readonly()`.',
    inputs: {
      delivery: 'Controls `hidden` and `applyWhen` for the shipping address.',
      business: 'Enables or disables the `vatId` field along with a reason.',
      locked: 'Switches the order reference to `readonly`.',
    },
    outputs: {
      'checkoutForm().valid()': 'Hidden, disabled, and readonly fields do not block parent validity.',
      'vatId().disabledReasons()': 'Explains in the UI why the field is currently disabled.',
    },
    whenUseful: [
      'Forms with mode switches (personal vs. business, pickup vs. shipping, wizard steps).',
      'Type-safe validation of discriminated unions in your model using `applyWhenValue`.',
    ],
    onChange:
      'Whenever a field read inside `logic` or `when` (via `valueOf`) changes, affected sub-schemas as well as `disabled`, `hidden`, and `readonly` recompute immediately – updating parent validity as well.',
    pitfalls: [
      '`hidden()` does **not** automatically hide the DOM element – you must guard it in the template with `@if (!myForm.address().hidden())`.',
      'Disabled, hidden, **and `readonly`** fields do **not** contribute to `valid()`, `touched()`, or `dirty()` of their parent – an invalid hidden field will not block submission.',
      'Passing a function directly (`disabled(p.x, fn)`, `hidden(p.x, fn)`, `readonly(p.x, fn)`) is `@deprecated` in Angular 22.3 – always use `{ when: ... }`.',
      'In `disabled({ when })`, an empty string `\'\'` evaluates as `false` (enabled); only a non-empty string disables the field and adds a `DisabledReason`.',
    ],
    comparison: [
      {
        title: 'control.disable() + setValidators() in valueChanges',
        text: 'In Reactive Forms, conditional logic typically needs imperative `valueChanges` subscriptions calling `enable()`/`disable()`, `setValidators()`, and `updateValueAndValidity({ emitEvent: false })`. Signal Forms expresses dependencies declaratively.',
      },
    ],
    tags: ['conditional', 'disabled', 'hidden', 'readonly', 'disabledReasons', 'applyWhenValue'],
    compatStatement: '`applyWhen`, `applyWhenValue`, `disabled`, `hidden`, and `readonly` carry `@publicApi 22.0`; the direct-function overloads of `disabled`/`hidden`/`readonly` are `@deprecated`.',
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, applyWhen, disabled, form, hidden, pattern, readonly, required } from '@angular/forms/signals';

@Component({ selector: 'app-checkout', imports: [FormField], templateUrl: './checkout.html' })
export class Checkout {
  readonly model = signal({
    delivery: 'pickup' as 'pickup' | 'shipping',
    address: { street: '', city: '' },
    business: false,
    vatId: '',
    locked: true,
    orderRef: 'ORD-2026-42',
  });

  readonly checkoutForm = form(this.model, p => {
    hidden(p.address, { when: ({ valueOf }) => valueOf(p.delivery) !== 'shipping' });
    applyWhen(p.address, ({ valueOf }) => valueOf(p.delivery) === 'shipping', addr => {
      required(addr.street, { message: 'Shipping street is required.' });
      required(addr.city, { message: 'City is required.' });
    });

    disabled(p.vatId, {
      when: ({ valueOf }) => (valueOf(p.business) ? false : 'Business customers only'),
    });
    required(p.vatId, { when: ({ valueOf }) => valueOf(p.business), message: 'VAT ID is required.' });
    pattern(p.vatId, /^DE\\d{9}$/, { message: 'Format: DE + 9 digits.' });

    readonly(p.orderRef, { when: ({ valueOf }) => valueOf(p.locked) });
  });
}`,
      html: `<label><input type="radio" [formField]="checkoutForm.delivery" value="pickup"> Pickup</label>
<label><input type="radio" [formField]="checkoutForm.delivery" value="shipping"> Shipping</label>

@if (!checkoutForm.address().hidden()) {
  <input [formField]="checkoutForm.address.street" placeholder="Street">
  <input [formField]="checkoutForm.address.city" placeholder="City">
}

<label><input type="checkbox" [formField]="checkoutForm.business"> Business customer</label>
<input [formField]="checkoutForm.vatId" placeholder="DE123456789">
@for (r of checkoutForm.vatId().disabledReasons(); track r.message) {
  <small>{{ r.message }}</small>
}

<input [formField]="checkoutForm.orderRef">`,
    },
  },

  validateTree: {
    summary: 'Validates relationships across multiple fields and attaches errors directly to specific child fields in the FieldTree.',
    purpose: [
      'For custom rules on a single field, `validate(path, ctx => ...)` is enough. Whenever you need to compare multiple fields – like password + confirmation or start date ≤ end date – use `validateTree()`.',
      'The key advantage: errors returned from `validateTree()` may specify a target `fieldTree` (`fieldTreeOf(p.confirm)`), so the error appears right on that child field rather than on the whole form. For external schema libraries such as Zod or Valibot, `validateStandardSchema()` is built in too.',
    ],
    signatureLabels: ['Subtree & cross-field validation', 'Single-field validator', 'External schemas (Standard Schema V1, e.g. Zod)'],
    params: {
      path: 'Path of the parent node (often the root `p`) encompassing all participating fields.',
      logic: 'Reactive function receiving `{ value, valueOf, stateOf, fieldTreeOf }`; returns `undefined` or one/many `ValidationError`s.',
    },
    returns: 'Registers the validator. Targeted errors show up on `targetField().errors()` and `root().errorSummary()`.',
    inputs: {
      'password / confirm': 'Password input and confirmation.',
      'startDate / endDate': 'Date range (ISO `YYYY-MM-DD`).',
    },
    outputs: {
      'confirm().errors()': 'Targeted cross-field error directly on the confirmation field.',
      'endDate().errors()': 'Targeted date-order error directly on the end date field.',
      'accountForm().errors()': 'Stays empty while all errors target child fields.',
    },
    whenUseful: [
      'Password confirmation, date or numeric ranges (`min ≤ max`), or combined business rules.',
      'Whenever group-level validation errors should render right next to the offending input field.',
    ],
    onChange:
      'Whenever any field read via `value()` or `valueOf()` changes, the validator re-runs automatically and updates the targeted field’s `errors()` with no manual `updateValueAndValidity()`.',
    pitfalls: [
      'An error with `fieldTree: fieldTreeOf(p.confirm)` appears in `confirm().errors()` and `form().errorSummary()` – **not** in `form().errors()`. Checking only root `errors()` misses targeted child errors.',
      '`validate()` (without `Tree`) cannot target another field; its errors always attach to the path it was registered on.',
      'Just like `computed()`, only paths actually read via `valueOf()` during the last run are tracked (watch out for early `return` statements before a second `valueOf()`).',
      'For Zod, Valibot, or ArkType you don’t need a manual `validateTree` wrapper – `validateStandardSchema(p, zodSchema)` maps path issues directly onto matching child fields.',
    ],
    comparison: [
      {
        title: 'Group ValidatorFn',
        text: 'A Reactive Forms group validator attaches errors to the `FormGroup`, not the individual `FormControl`. Putting the error on a child control means calling `setErrors()` manually – and remembering to clear it without wiping other errors.',
      },
    ],
    tags: ['cross-field', 'custom validator', 'validate', 'fieldTreeOf', 'valueOf', 'zod', 'standard schema'],
    compatStatement: '`validateTree`, `validate`, and `validateStandardSchema` carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, form, required, validate, validateTree } from '@angular/forms/signals';

@Component({ selector: 'app-password-range', imports: [FormField], templateUrl: './password-range.html' })
export class PasswordRange {
  readonly model = signal({
    password: '',
    confirm: '',
    startDate: '2026-06-10',
    endDate: '2026-06-05',
  });

  readonly securityForm = form(this.model, p => {
    required(p.password, { message: 'Password is required.' });
    validate(p.password, ({ value }) => {
      const v = value();
      if (v && (v.length < 8 || !/\\d/.test(v))) {
        return { kind: 'weak', message: 'At least 8 characters and 1 digit.' };
      }
      return undefined;
    });

    validateTree(p, ({ valueOf, fieldTreeOf }) => {
      const errors = [];
      const pw = valueOf(p.password);
      const confirm = valueOf(p.confirm);
      if (confirm && pw !== confirm) {
        errors.push({
          fieldTree: fieldTreeOf(p.confirm),
          kind: 'mismatch',
          message: 'Passwords do not match.',
        });
      }
      const start = valueOf(p.startDate);
      const end = valueOf(p.endDate);
      if (start && end && end < start) {
        errors.push({
          fieldTree: fieldTreeOf(p.endDate),
          kind: 'dateOrder',
          message: 'End date must be on or after start date.',
        });
      }
      return errors;
    });
  });
}`,
      html: `<input type="password" [formField]="securityForm.password">
<input type="password" [formField]="securityForm.confirm">
@for (err of securityForm.confirm().errors(); track err.kind) {
  <p>{{ err.message }}</p>
}

<input type="date" [formField]="securityForm.startDate">
<input type="date" [formField]="securityForm.endDate">
@for (err of securityForm.endDate().errors(); track err.kind) {
  <p>{{ err.message }}</p>
}`,
    },
  },

  validateAsync: {
    summary: 'Binds asynchronous validation backed by a resource() to a field – with pending(), built-in debounce, and error handling.',
    purpose: [
      '`validateAsync()` integrates Signal Forms directly with Angular’s `resource()` primitive: `params` computes the lookup parameters from `FieldContext`, `factory` constructs the resource (with automatic cancellation via `AbortSignal`), and `onSuccess` / `onError` map the outcome to `ValidationError`s.',
      'For straightforward HTTP GET checks, `validateHttp()` provides an `httpResource`-powered shorthand.',
    ],
    signatureLabels: ['Resource-based async validation', 'HTTP shorthand (via httpResource)'],
    params: {
      path: 'Path of the field to validate asynchronously.',
      'opts.params': 'Computes the resource parameters from `FieldContext`.',
      'opts.factory': 'Constructs the resource; receives `undefined` when validation does not need to run.',
      'opts.debounce': 'Delay in milliseconds (or custom function) before triggering the async check.',
      'opts.onSuccess': 'Maps the resolved result to validation errors (or `undefined`).',
      'opts.onError': 'Required handler for network or HTTP errors thrown by the resource.',
      'opts.when': 'Optional predicate controlling whether async validation runs.',
    },
    returns: 'Drives `pending()`, `valid()`, `invalid()`, and `errors()` on the field. Call `field().reloadValidation()` to re-run manually.',
    inputs: {
      username: 'Desired username (taken: `admin`, `angular`, `signals`, `ada`).',
      simulateError: 'Simulates a network error so you can inspect `onError` live.',
    },
    outputs: {
      'username().pending()': '`true` while the async check is in flight.',
      'username().valid() / invalid()': 'While `pending()` is true, both are `false`!',
      'requests()': 'Counts actual lookup calls (proving sync errors skip async calls).',
    },
    whenUseful: [
      'Backend availability checks (username, domain, coupon code, duplicate email).',
      'Any server-side check needing cancellation of stale requests, debouncing, and loading state.',
    ],
    onChange:
      'Only after all synchronous validators pass does Angular wait for `debounce`, set `pending()` to `true`, and invoke the resource `loader`. A newer keystroke cancels any in-flight request via `abortSignal`.',
    pitfalls: [
      '**Sync before async:** `validateAsync` and `validateHttp` only run **once all synchronous validators pass**. While e.g. `minLength(p.username, 3)` is failing, no request is triggered.',
      '**`valid()` is not `!invalid()`:** While `pending()` is `true`, `valid()` is `false` and `invalid()` is also `false` (no error yet). UI indicators should distinguish all three states.',
      'The `params` signal passed to `factory(params)` becomes `undefined` whenever validation should not run (sync failure or `when: false`). `resource({ params, loader })` handles this automatically.',
      '`onError` is required: failed requests (timeouts, 500s) are mapped explicitly to a `ValidationError` rather than silently ignored.',
    ],
    comparison: [
      {
        title: 'AsyncValidatorFn + RxJS',
        text: 'In Reactive Forms, a debounced async validator typically requires manual `timer(400).pipe(switchMap(...), catchError(...))` plus `statusChanges`. `validateAsync` integrates `resource()`, `AbortSignal`, `debounce`, and `onError` directly in the schema.',
      },
    ],
    tags: ['async', 'resource', 'pending', 'validateHttp', 'debounce', 'server', 'availability'],
    compatStatement: '`validateAsync` and `validateHttp` carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, resource, signal } from '@angular/core';
import { FormField, form, minLength, required, validateAsync } from '@angular/forms/signals';

@Component({ selector: 'app-username-check', imports: [FormField], templateUrl: './username-check.html' })
export class UsernameCheck {
  readonly model = signal({ username: '' });

  readonly userForm = form(this.model, p => {
    required(p.username, { message: 'Username is required.' });
    minLength(p.username, 3, { message: 'At least 3 characters (async check runs only after this passes).' });

    validateAsync(p.username, {
      params: ({ value }) => value().trim().toLowerCase(),
      debounce: 400,
      factory: params =>
        resource({
          params,
          loader: async ({ params: name, abortSignal }) => checkAvailability(name, abortSignal),
        }),
      onSuccess: taken => (taken ? { kind: 'taken', message: 'Username is already taken.' } : undefined),
      onError: () => ({ kind: 'network', message: 'Availability check failed – please try again.' }),
    });
  });
}`,
      html: `<label for="u-name">Username</label>
<input id="u-name" [formField]="userForm.username" autocomplete="username" autocorrect="off" autocapitalize="none">

@if (userForm.username().pending()) {
  <p role="status">Checking availability …</p>
} @else if (userForm.username().touched() && userForm.username().invalid()) {
  <p>{{ userForm.username().errors()[0].message }}</p>
} @else if (userForm.username().touched() && userForm.username().valid()) {
  <p>Available!</p>
}`,
    },
  },

  debounce: {
    summary: 'Delays writing UI edits into the form model by a duration in milliseconds, until blur, or via a custom Debouncer.',
    purpose: [
      '`debounce()` decouples responsive typing in the input (`controlValue()`) from writing to the data model (`value()` / `model()`). The control stays immediate while downstream computeds, validators, or searches wait for a pause or blur.',
      'As configuration, `debounce()` accepts a duration in milliseconds, the string `\'blur\'`, or a custom `Debouncer` function with an `AbortSignal`.',
    ],
    params: {
      path: 'Target path of the field (or subtree) whose UI updates should be debounced.',
      config: 'Duration in ms, `\'blur\'` to commit on focus loss, or a custom `Debouncer` `(ctx, abortSignal) => Promise<void> | void`.',
    },
    returns: 'Writes UI edits immediately to `controlValue()` while delaying updates to `value()` and the model signal.',
    inputs: {
      'controlValue()': 'Unbuffered current text in the input (updates on every keystroke).',
      'mode / delay': 'Controls the wait duration or commits only on `blur`.',
    },
    outputs: {
      'value() / model()': 'Debounced model value – shown on the lower lane of the timeline.',
    },
    whenUseful: [
      'Search and filter inputs where derived `computed()` or `resource()` calls should not fire on every keystroke.',
      'Committing and validating only when the user leaves the field via `debounce(p.email, \'blur\')` (like `updateOn: \'blur\'`).',
    ],
    onChange:
      'Every keystroke updates `controlValue()` immediately and aborts any pending debounce timer via `AbortSignal`. Only after the quiet period – or immediately on `blur` / `markAsTouched()` – does `value()` (and `model()`) update.',
    pitfalls: [
      '`debounce()` only delays updates coming from the UI control (`controlValue()`). Calling `model.set(...)` or `field().value.set(...)` directly writes immediately.',
      'With `debounce(path, ms)`, blurring the field flushes the pending value **immediately** rather than waiting out the remaining milliseconds – handy when clicking Submit right after typing.',
      'In custom controls (`FormValueControl`), `debounce(\'blur\')` only works if the component emits its `touch` output on `blur`.',
      'Do not confuse with `validateAsync({ debounce })`: `debounce()` delays the *model update* itself, whereas `validateAsync.debounce` only delays the *async check*.',
    ],
    comparison: [
      {
        title: 'debounceSignal (@ddtmm/angular-signal-generators)',
        text: '`debounceSignal` debounces any general signal. `debounce()` from `@angular/forms/signals` sits specifically between UI control (`controlValue`) and form model (`value`), supports `\'blur\'`, and flushes automatically on blur.',
      },
      {
        title: "updateOn: 'blur' / valueChanges + debounceTime",
        text: 'Reactive Forms only offered `updateOn: \'blur\'` natively; time-based debouncing required `valueChanges.pipe(debounceTime(ms))` while `control.value` had already mutated immediately.',
      },
    ],
    tags: ['debounce', 'blur', 'controlValue', 'delay', 'timing', 'updateOn', 'timeline'],
    compatStatement: '`debounce` carries `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, debounce, form } from '@angular/forms/signals';

@Component({ selector: 'app-debounced-search', imports: [FormField], templateUrl: './search.html' })
export class DebouncedSearch {
  readonly model = signal({ query: '', note: '' });

  readonly searchForm = form(this.model, p => {
    debounce(p.query, 500);     // 500 ms quiet period (or immediately on blur)
    debounce(p.note, 'blur');   // commit only when leaving the field
  });
}`,
      html: `<label for="q">Search (500 ms)</label>
<input id="q" type="text" [formField]="searchForm.query">
<p>UI immediate: {{ searchForm.query().controlValue() }} · Model: {{ model().query }}</p>

<label for="note">Note (on blur)</label>
<input id="note" type="text" [formField]="searchForm.note">
<p>Model: {{ model().note }}</p>`,
    },
  },

  submit: {
    summary: 'Runs form submission cleanly, tracks submitting(), blocks concurrent submits, and maps server errors straight onto target fields.',
    purpose: [
      '`submit()` marks all fields as `touched`, runs validation, and invokes your async `action` when valid – keeping `submitting()` `true` throughout.',
      'Paired with `<form [formRoot]="...">`, Angular automatically sets `novalidate` and calls `preventDefault()`. Errors returned from `action` with a `fieldTree` appear right on the corresponding field; when client validation fails, `onInvalid` lets you move focus with `focusBoundControl()`.',
    ],
    signatureLabels: ['With submit options (action, onInvalid, ignoreValidators)', 'Shorthand with action function', 'Directive for <form [formRoot]>'],
    params: {
      form: 'The field tree to submit (root or sub-form).',
      'options.action': 'Async save handler returning `undefined` on success or targeted server errors `{ fieldTree, kind, message }`.',
      'options.onInvalid': 'Called when submission is blocked by validation errors (ideal for `focusBoundControl()`).',
      'options.ignoreValidators': 'Controls how pending/invalid validators are treated (default: `\'pending\'`).',
    },
    returns: '`true` if `action` completed without errors; otherwise `false` (invalid, server errors, or submission already in progress).',
    inputs: {
      bookingForm: 'Form bound via `<form [formRoot]="bookingForm">`.',
      coupon: 'Coupon code (e.g. `EXPIRED` triggers a targeted server error).',
    },
    outputs: {
      'bookingForm().submitting()': '`true` while `action` runs (disables button to prevent double-posts).',
      'coupon().errors()': 'Receives the server-returned error directly on the coupon field.',
    },
    whenUseful: [
      'Every backend form submission needing loading state and field-specific server error mapping.',
      'Accessible error flows: keep the submit button clickable and move focus to the first invalid control in `onInvalid` via `focusBoundControl()`.',
    ],
    onChange:
      'On submit, all fields are marked `touched`. If invalid, `onInvalid` runs. If valid, Angular sets `submitting()` to `true`, awaits `action`, attaches returned errors to their target `fieldTree`s, and clears `submitting()`.',
    pitfalls: [
      'Without `[formRoot]`, native browser validation kicks in and a regular submit reloads the page. `[formRoot]` handles `novalidate`, `preventDefault()`, and `submit()` automatically.',
      'Concurrent submissions are prohibited: if `submitting()` is already `true`, subsequent `submit()` calls immediately return `false` without invoking `action`.',
      'By default `ignoreValidators` is `\'pending\'`, meaning in-flight async validators do **not** block submission. Set `ignoreValidators: \'none\'` to require all validators to finish passing first.',
      'Do not disable the submit button solely because `invalid()` is `true` (keyboard and screen-reader users lose error discovery); disable only while `submitting()` and focus the first invalid field in `onInvalid`.',
    ],
    comparison: [
      {
        title: '(ngSubmit) + manual submitting flag',
        text: 'In Reactive Forms every submit repeats `markAllAsTouched()`, `if (form.invalid) return`, a manual `isSubmitting` flag, and `control.setErrors({ server: ... })`. `submit()` + `FormRoot` unify the entire lifecycle.',
      },
    ],
    tags: ['FormRoot', 'submitting', 'server errors', 'onInvalid', 'focusBoundControl', 'submit'],
    compatStatement: '`submit`, `FormRoot`, and `FormSubmitOptions` carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';

@Component({ selector: 'app-booking', imports: [FormField, FormRoot], templateUrl: './booking.html' })
export class Booking {
  readonly model = signal({ email: '', coupon: 'EXPIRED' });

  readonly bookingForm = form(
    this.model,
    p => {
      required(p.email, { message: 'Please enter an email.' });
      email(p.email, { message: 'Invalid email address.' });
    },
    {
      submission: {
        action: async f => {
          const res = await saveBooking(f().value());
          if (res.couponExpired) {
            return [{ fieldTree: f.coupon, kind: 'server', message: 'Coupon code has expired.' }];
          }
          return undefined;
        },
        onInvalid: f => {
          f().errorSummary()[0]?.fieldTree().focusBoundControl();
        },
      },
    },
  );
}`,
      html: `<form [formRoot]="bookingForm">
  <label for="b-email">Email</label>
  <input id="b-email" type="email" [formField]="bookingForm.email">

  <label for="b-coupon">Coupon code (optional)</label>
  <input id="b-coupon" type="text" [formField]="bookingForm.coupon">
  @for (err of bookingForm.coupon().errors(); track err.kind) {
    <p>{{ err.message }}</p>
  }

  <button type="submit" [disabled]="bookingForm().submitting()">
    {{ bookingForm().submitting() ? 'Submitting …' : 'Submit booking' }}
  </button>
</form>`,
    },
  },

  transformedValue: {
    summary: 'Synchronizes a raw UI value inside a custom control with a FormValueControl model() via parse/format – reporting parse errors automatically.',
    purpose: [
      'Custom form components in Signal Forms no longer need `ControlValueAccessor` or `NG_VALUE_ACCESSOR`: implement `FormValueControl<T>` with `readonly value = model.required<T>()` (or `FormCheckboxControl` with `checked`) and bind directly with `[formField]`.',
      'When the UI displays a different representation than the model (e.g. localized text `"12,50"` in an `<input>` vs. `number | null` in the model), `transformedValue()` converts both ways and automatically reports parse errors to the enclosing Signal Forms field.',
    ],
    signatureLabels: ['Raw value transformation with parse errors', 'Custom control contract (FormValueControl)'],
    params: {
      value: 'The custom control’s `model()` signal synchronized with the bound `FieldTree`.',
      'options.parse': 'Parses raw UI input. Returns `{ value }`, `{ error }`, or both; omitting `value` leaves the model unchanged.',
      'options.format': 'Formats the model value for display in the UI control.',
    },
    returns: 'Writable signal for the raw value in the control template plus `parseErrors()` (which are also reported automatically to the nearest Signal Forms field).',
    inputs: {
      'raw (Texteingabe)': 'Raw text entered in the custom control (e.g. `"19,90"` or invalid `"abc"`).',
      'disabled / required': 'Automatically bound by `[formField]` onto the `FormValueControl`.',
    },
    outputs: {
      'model().amount': 'Parsed number in the form model (unchanged when parsing fails).',
      'invoiceForm.amount().errors()': 'Automatically includes both schema validators (`min`) and `parseErrors` from the custom control.',
    },
    whenUseful: [
      'Custom currency, date, percentage, tag, or unit inputs with localized formatting (`12,50 €` ↔ `12.5`).',
      'Reusable design-system form controls without `ControlValueAccessor` boilerplate.',
    ],
    onChange:
      'Typing in the custom control calls `raw.set(...)`, running `parse`. If `parse` returns `value`, `this.value` (and the form model) updates; if it returns `error`, the error appears immediately in `parseErrors()` and `field().errors()`. Conversely, model changes re-format the raw string via `format`.',
    pitfalls: [
      'A `FormValueControl` must define `value = model.required<T>()` and must **not** define `checked`; a `FormCheckboxControl` conversely defines `checked = model.required<boolean>()` without `value`.',
      'Emit `readonly touch = output<void>()` on `blur` (not `focus`), otherwise `touched()` stays `false` and `debounce(\'blur\')` never fires.',
      'If `parse()` returns only `{ error }` without `value`, the model keeps its previous valid value – yet the field is still `invalid()` because the parse error is reported automatically.',
      'Implement `focus(options?: FocusOptions)` on your custom control so `focusBoundControl()` focuses the inner `<input>` instead of the host element.',
    ],
    comparison: [
      {
        title: 'ControlValueAccessor + NG_VALUE_ACCESSOR',
        text: 'Reactive Forms custom controls required `NG_VALUE_ACCESSOR` with `forwardRef`, four interface methods (`writeValue`, `registerOnChange`, `registerOnTouched`, `setDisabledState`), and often `NG_VALIDATORS` for parse errors. `FormValueControl` reduces that to `model()` + optional inputs.',
      },
    ],
    tags: ['custom control', 'FormValueControl', 'FormCheckboxControl', 'parse', 'format', 'parseErrors', 'CVA'],
    compatStatement: '`transformedValue`, `FormValueControl`, `FormCheckboxControl`, and `FormUiControl` carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, input, model, output } from '@angular/core';
import { FormField, FormValueControl, form, min, required, transformedValue } from '@angular/forms/signals';

@Component({
  selector: 'app-euro-input',
  template: \`
    <input type="text" inputmode="decimal"
           [value]="raw()"
           [disabled]="disabled()"
           [attr.aria-invalid]="touched() && invalid() ? 'true' : 'false'"
           (input)="raw.set($any($event.target).value)"
           (blur)="touch.emit()" />
  \`,
})
export class EuroInput implements FormValueControl<number | null> {
  readonly value = model.required<number | null>();
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();

  protected readonly raw = transformedValue<number | null, string>(this.value, {
    parse: text => {
      const clean = text.trim().replace(',', '.');
      if (!clean) return { value: null };
      const parsed = Number(clean);
      return Number.isFinite(parsed)
        ? { value: Math.round(parsed * 100) / 100 }
        : { error: { kind: 'parse', message: \`"\${text}" is not a valid amount.\` } };
    },
    format: num => (num === null ? '' : num.toFixed(2).replace('.', ',')),
  });
}

// Usage in parent form – zero ControlValueAccessor boilerplate:
// readonly invoiceForm = form(this.model, p => {
//   required(p.amount, { message: 'Amount is required.' });
//   min(p.amount, 5, { message: 'Minimum amount is €5.00.' });
// });`,
      html: `<label for="amount">Invoice amount (EUR)</label>
<app-euro-input id="amount" [formField]="invoiceForm.amount" />

@if (invoiceForm.amount().touched() && invoiceForm.amount().invalid()) {
  <p>{{ invoiceForm.amount().errors()[0].message }}</p>
}
<p>Model value (number | null): {{ model().amount }}</p>`,
    },
  },

  compatForm: {
    summary: 'Bridge for incremental migration from Reactive Forms to Signal Forms: mixes FormControl instances in the model signal, unwraps values with extractValue(), and adds SignalFormControl + NG_STATUS_CLASSES.',
    purpose: [
      'Large legacy forms can rarely be rewritten in one shot. `compatForm()` works like `form()` while allowing existing Reactive Forms controls (`FormControl`, `FormGroup`, `FormArray`) inside the model signal alongside new signal fields – aggregating `valid`, `dirty`, `touched`, and `errorSummary` uniformly.',
      '`extractValue()` unwraps the tree into plain data (optionally filtered by `{ dirty: true }`), `SignalFormControl` supports bottom-up migration inside an existing `FormGroup`, and `NG_STATUS_CLASSES` preserves existing `.ng-invalid`/`.ng-touched` CSS rules.',
    ],
    signatureLabels: ['Top-down migration with compatForm', 'Unwrapping values (optionally filtered)', 'Bottom-up migration & legacy CSS classes'],
    params: {
      model: 'Model signal that may mix plain values with existing `AbstractControl` instances.',
      schema: 'Signal Forms schema – applies to native fields (not embedded `AbstractControl`s).',
      filter: 'Optional for `extractValue(field, filter)`: `{ dirty?, touched?, enabled? }`, e.g. for PATCH payloads.',
    },
    returns: 'Field tree where embedded Reactive controls are exposed via `field().control()`, while `field().value()` returns the unwrapped value as a signal.',
    inputs: {
      'name (Signal-Feld)': 'Already migrated field using `[formField]` and a Signal Forms schema.',
      'legacyEmail (FormControl)': 'Unmigrated Reactive control still bound with `[formControl]`.',
    },
    outputs: {
      'extractValue(profileForm)': 'Plain JSON object without `FormControl` wrappers.',
      'extractValue(f, { dirty: true })': 'Only modified fields (e.g. for PATCH requests).',
      'profileForm().valid()': 'Combines Signal Forms and Reactive Forms validators.',
    },
    whenUseful: [
      'Top-down migration: wrap existing complex Reactive sub-forms unchanged and migrate field by field.',
      'Bottom-up migration: drop a `new SignalFormControl(...)` into an existing `FormGroup`.',
    ],
    onChange:
      'Changes in the embedded `FormControl` (value, status, `touched`, `dirty`, errors) are bridged into the `FieldTree` signals via a compat adapter, keeping `profileForm().valid()` and `extractValue()` continuously in sync.',
    pitfalls: [
      'You cannot attach Signal Forms rules (`required`, `validate`, …) to an `AbstractControl` path inside `compatForm` (`CompatSchemaPath` prevents this at compile time via `SchemaPathRules.Unsupported`) – keep existing validators on the `FormControl` until that field is migrated.',
      '`model()` still holds the `FormControl` instance itself (not its raw string). Always call `extractValue(myForm)` for serialization or API payloads (`myForm.legacyEmail().value()` already returns the unwrapped value).',
      'Existing CSS selectors targeting `.ng-valid`, `.ng-invalid`, or `.ng-touched` only work on `[formField]` if you provide `provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })`.',
      '`compatForm` is a migration bridge, not the end state: once all `AbstractControl`s are removed from the model, switch to `form()` and drop the `/compat` import.',
    ],
    comparison: [
      {
        title: 'Bottom-up with SignalFormControl + NG_STATUS_CLASSES',
        text: 'Instead of converting the outer form first, you can replace individual fields inside an existing `FormGroup` with `SignalFormControl` and keep legacy CSS selectors working via `provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })`.',
        code: `const legacyGroup = new FormGroup({
  name: new SignalFormControl('', p => { required(p); }),
  email: new FormControl('', Validators.email),
});
// In the template: <input [formField]="legacyGroup.controls.name.fieldTree">`,
      },
    ],
    tags: ['migration', 'reactive forms', 'FormControl', 'SignalFormControl', 'extractValue', 'NG_STATUS_CLASSES', 'compat'],
    compatStatement: '`compatForm`, `extractValue`, `SignalFormControl`, and `NG_STATUS_CLASSES` carry `@publicApi 22.0` in the typings.',
    code: {
      ts: `import { Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, required } from '@angular/forms/signals';
import { compatForm, extractValue } from '@angular/forms/signals/compat';

@Component({
  selector: 'app-profile-migration',
  imports: [FormField, ReactiveFormsModule],
  templateUrl: './profile-migration.html',
})
export class ProfileMigration {
  readonly model = signal({
    // Already migrated → native signal field
    name: 'Ada Lovelace',
    // Still legacy → existing Reactive FormControl
    legacyEmail: new FormControl('ada@example.com', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  readonly profileForm = compatForm(this.model, p => {
    required(p.name, { message: 'Name is required.' });
    // p.legacyEmail keeps using the validators on the FormControl
  });

  readonly payload = computed(() => extractValue(this.profileForm));
  readonly dirtyOnly = computed(() => extractValue(this.profileForm, { dirty: true }));
}`,
      html: `<label for="m-name">Name (Signal Form)</label>
<input id="m-name" [formField]="profileForm.name">

<label for="m-email">Email (Legacy FormControl)</label>
<input id="m-email" type="email" [formControl]="profileForm.legacyEmail().control()">

<p>Overall valid: {{ profileForm().valid() }} · Dirty: {{ profileForm().dirty() }}</p>
<pre>{{ payload() | json }}</pre>`,
    },
  },
};
