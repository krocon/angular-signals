import { ChangeDetectionStrategy, Component, ElementRef, computed, input, model, output, resource, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  FormField,
  FormRoot,
  FormValueControl,
  ValidationError,
  apply,
  applyEach,
  applyWhen,
  disabled,
  email,
  form,
  hidden,
  max,
  min,
  minLength,
  pattern,
  provideSignalFormsConfig,
  readonly as readonlyRule,
  required,
  schema,
  transformedValue,
  validate,
  validateAsync,
  validateTree,
} from '@angular/forms/signals';
import { NG_STATUS_CLASSES, SignalFormControl, compatForm, extractValue } from '@angular/forms/signals/compat';
import { LocalText, text, tr } from '../core/i18n';
import { SignalFlow } from '../shared/signal-flow';

/* -------------------------------------------------------------------------- */
/* 1. form – Grundlagen, Validatoren, FieldState & Pitfalls                   */
/* -------------------------------------------------------------------------- */

@Component({
  selector: 'demo-form',
  imports: [FormField, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <div class="field">
          <label class="field-label" for="df-name">{{ tr('Name', 'Name') }} <span aria-hidden="true">*</span></label>
          <input id="df-name" type="text" autocomplete="name" [formField]="regForm.name"
                 [attr.aria-invalid]="regForm.name().touched() && regForm.name().invalid() ? 'true' : 'false'"
                 [attr.aria-describedby]="regForm.name().touched() && regForm.name().invalid() ? 'df-name-err' : null"
                 [placeholder]="tr('Ada Lovelace', 'Ada Lovelace')">
          @if (regForm.name().touched() && regForm.name().invalid()) {
            <span id="df-name-err" class="field-error"><span aria-hidden="true">⚠</span> {{ regForm.name().errors()[0].message }}</span>
          }
        </div>

        <div class="field">
          <label class="field-label" for="df-email">{{ tr('E-Mail', 'Email') }} <span aria-hidden="true">*</span></label>
          <input id="df-email" type="email" autocomplete="email" autocorrect="off" autocapitalize="none" spellcheck="false"
                 [formField]="regForm.email"
                 [attr.aria-invalid]="regForm.email().touched() && regForm.email().invalid() ? 'true' : 'false'"
                 [attr.aria-describedby]="regForm.email().touched() && regForm.email().invalid() ? 'df-email-err' : null"
                 placeholder="ada@example.com">
          @if (regForm.email().touched() && regForm.email().invalid()) {
            <span id="df-email-err" class="field-error"><span aria-hidden="true">⚠</span> {{ regForm.email().errors()[0].message }}</span>
          }
        </div>

        <div class="field">
          <label class="field-label" for="df-seats">{{ tr('Plätze (1–10)', 'Seats (1–10)') }}</label>
          <input id="df-seats" type="number" [formField]="regForm.seats"
                 [attr.aria-invalid]="regForm.seats().touched() && regForm.seats().invalid() ? 'true' : 'false'"
                 [attr.aria-describedby]="regForm.seats().touched() && regForm.seats().invalid() ? 'df-seats-err' : null">
          @if (regForm.seats().touched() && regForm.seats().invalid()) {
            <span id="df-seats-err" class="field-error"><span aria-hidden="true">⚠</span> {{ regForm.seats().errors()[0].message }}</span>
          }
        </div>

        <div class="field">
          <label class="check" for="df-acc">
            <input id="df-acc" type="checkbox" [formField]="regForm.accepted"
                   [attr.aria-invalid]="regForm.accepted().touched() && regForm.accepted().invalid() ? 'true' : 'false'"
                   [attr.aria-describedby]="regForm.accepted().touched() && regForm.accepted().invalid() ? 'df-acc-err' : null">
            <span>{{ tr('Bedingungen bestätigen (required prüft false!)', 'Accept terms (required treats false as empty!)') }}</span>
          </label>
          @if (regForm.accepted().touched() && regForm.accepted().invalid()) {
            <span id="df-acc-err" class="field-error"><span aria-hidden="true">⚠</span> {{ regForm.accepted().errors()[0].message }}</span>
          }
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-sm" (click)="fillValid()">{{ tr('Gültig ausfüllen', 'Fill valid data') }}</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="regForm().markAsTouched()">markAsTouched()</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="resetAll()">reset()</button>
        </div>
      </form>

      <div class="demo-output">
        <span class="stat-label">regForm() · FieldState</span>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="regForm().valid() ? 'valid' : 'invalid'">valid: {{ regForm().valid() }}</span>
          <span class="state-pill sm" [attr.data-state]="regForm().dirty() ? 'info' : null">dirty: {{ regForm().dirty() }}</span>
          <span class="state-pill sm" [attr.data-state]="regForm().touched() ? 'info' : null">touched: {{ regForm().touched() }}</span>
          <span class="state-pill sm" [attr.data-state]="regForm().errorSummary().length ? 'invalid' : 'valid'">errors: {{ regForm().errorSummary().length }}</span>
        </div>
        <span class="stat-label">model() (Single Source of Truth)</span>
        <pre class="json-out">{{ modelJson() }}</pre>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class FormDemo {
  readonly tr = tr;
  readonly model = signal({
    name: '',
    email: '',
    seats: 2,
    accepted: false,
  });

  readonly regForm = form(this.model, p => {
    required(p.name, { message: () => tr('Bitte einen Namen angeben.', 'Please enter a name.') });
    required(p.email, { message: () => tr('E-Mail ist erforderlich.', 'Email is required.') });
    email(p.email, { message: () => tr('Bitte eine gültige E-Mail-Adresse eingeben.', 'Please enter a valid email address.') });
    min(p.seats, 1, { message: () => tr('Mindestens 1 Platz.', 'At least 1 seat.') });
    max(p.seats, 10, { message: () => tr('Maximal 10 Plätze.', 'At most 10 seats.') });
    required(p.accepted, { message: () => tr('Bitte Bedingungen bestätigen.', 'Please accept the terms.') });
  });

  readonly modelJson = computed(() => JSON.stringify(this.model(), null, 2));

  readonly flow = [
    { label: 'model', value: () => this.model().name || '∅', kind: 'input' as const },
    { label: 'form()', caption: 'FieldTree + Schema', value: () => (this.regForm().valid() ? 'valid' : `${this.regForm().errorSummary().length} err`), kind: 'transform' as const },
    { label: 'regForm()', value: () => `valid=${this.regForm().valid()}`, kind: 'output' as const },
  ];

  fillValid() {
    this.model.set({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      seats: 3,
      accepted: true,
    });
  }

  resetAll() {
    this.regForm().reset({
      name: '',
      email: '',
      seats: 2,
      accepted: false,
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 2. applyEach – Verschachtelte Objekte, schema(), apply() & dynamische Arrays */
/* -------------------------------------------------------------------------- */

interface AddressModel {
  street: string;
  city: string;
}
interface OrderItemModel {
  title: string;
  qty: number;
  price: number;
}

const addressSchema = schema<AddressModel>(p => {
  required(p.street, { message: () => tr('Straße erforderlich.', 'Street is required.') });
  required(p.city, { message: () => tr('Ort erforderlich.', 'City is required.') });
});

const itemSchema = schema<OrderItemModel>(p => {
  required(p.title, { message: () => tr('Bezeichnung fehlt.', 'Title is required.') });
  min(p.qty, 1, { message: () => tr('Mindestens 1 Stück.', 'At least 1 unit.') });
  min(p.price, 1, { message: () => tr('Preis > 0 €.', 'Price > €0.') });
});

@Component({
  selector: 'demo-apply-each',
  imports: [FormField, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <fieldset class="form-fieldset">
          <legend>{{ tr('Lieferadresse', 'Shipping address') }} <code>apply(p.address, addressSchema)</code></legend>
          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="ae-street">{{ tr('Straße', 'Street') }}</label>
              <input id="ae-street" type="text" autocomplete="address-line1" [formField]="orderForm.address.street"
                     [attr.aria-invalid]="orderForm.address.street().touched() && orderForm.address.street().invalid() ? 'true' : 'false'">
              @if (orderForm.address.street().touched() && orderForm.address.street().invalid()) {
                <span class="field-error"><span aria-hidden="true">⚠</span> {{ orderForm.address.street().errors()[0].message }}</span>
              }
            </div>
            <div class="field">
              <label class="field-label" for="ae-city">{{ tr('Ort', 'City') }}</label>
              <input id="ae-city" type="text" autocomplete="address-level2" [formField]="orderForm.address.city"
                     [attr.aria-invalid]="orderForm.address.city().touched() && orderForm.address.city().invalid() ? 'true' : 'false'">
              @if (orderForm.address.city().touched() && orderForm.address.city().invalid()) {
                <span class="field-error"><span aria-hidden="true">⚠</span> {{ orderForm.address.city().errors()[0].message }}</span>
              }
            </div>
          </div>
        </fieldset>

        <fieldset class="form-fieldset">
          <legend>{{ tr('Positionen', 'Line items') }} <code>applyEach(p.items, itemSchema)</code></legend>
          @for (item of orderForm.items; track $index) {
            <div class="form-item">
              <div class="form-item-head">
                <span>#{{ item().keyInParent() + 1 }} · <span class="state-pill sm" [attr.data-state]="item().valid() ? 'valid' : 'invalid'">{{ item().valid() ? 'ok' : 'invalid' }}</span></span>
                <button type="button" class="btn btn-ghost btn-sm" (click)="removeItem($index)">{{ tr('Entfernen', 'Remove') }}</button>
              </div>
              <div class="field">
                <label class="field-label" [attr.for]="'ae-title-' + $index">{{ tr('Artikel', 'Item') }}</label>
                <input [id]="'ae-title-' + $index" type="text" [formField]="item.title"
                       [attr.aria-invalid]="item.title().touched() && item.title().invalid() ? 'true' : 'false'"
                       [placeholder]="tr('z. B. Angular Buch', 'e.g. Angular Book')">
                @if (item.title().touched() && item.title().invalid()) {
                  <span class="field-error"><span aria-hidden="true">⚠</span> {{ item.title().errors()[0].message }}</span>
                }
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" [attr.for]="'ae-qty-' + $index">{{ tr('Menge', 'Qty') }}</label>
                  <input [id]="'ae-qty-' + $index" type="number" [formField]="item.qty"
                         [attr.aria-invalid]="item.qty().touched() && item.qty().invalid() ? 'true' : 'false'">
                </div>
                <div class="field">
                  <label class="field-label" [attr.for]="'ae-price-' + $index">{{ tr('Preis (€)', 'Price (€)') }}</label>
                  <input [id]="'ae-price-' + $index" type="number" [formField]="item.price"
                         [attr.aria-invalid]="item.price().touched() && item.price().invalid() ? 'true' : 'false'">
                </div>
              </div>
            </div>
          } @empty {
            <p class="field-error"><span aria-hidden="true">⚠</span> {{ orderForm.items().errors()[0]?.message }}</p>
          }
          <div class="btn-row">
            <button type="button" class="btn btn-sm" (click)="addItem()">+ {{ tr('Position hinzufügen', 'Add item') }}</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="orderForm().markAsTouched()">{{ tr('Alle prüfen', 'Validate all') }}</button>
          </div>
        </fieldset>
      </form>

      <div class="demo-output">
        <span class="stat-label">{{ tr('Gesamtsumme (computed)', 'Total (computed)') }}</span>
        <output class="stat is-accent">{{ total() }} €</output>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="orderForm().valid() ? 'valid' : 'invalid'">valid: {{ orderForm().valid() }}</span>
          <span class="state-pill sm">root errors(): {{ orderForm().errors().length }}</span>
          <span class="state-pill sm" [attr.data-state]="orderForm().errorSummary().length ? 'invalid' : 'valid'">errorSummary(): {{ orderForm().errorSummary().length }}</span>
        </div>
        @if (orderForm().errorSummary().length) {
          <ol class="log" [attr.aria-label]="tr('Fehlersammlung', 'Error summary')">
            @for (e of orderForm().errorSummary(); track $index) {
              <li>{{ e.kind }}: {{ e.message }}</li>
            }
          </ol>
        }
        <pre class="json-out">{{ modelJson() }}</pre>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class ApplyEachDemo {
  readonly tr = tr;
  readonly model = signal<{ address: AddressModel; items: OrderItemModel[] }>({
    address: { street: 'Musterweg 4', city: 'Berlin' },
    items: [
      { title: 'Workshop-Ticket', qty: 2, price: 49 },
      { title: 'Signals-Poster', qty: 1, price: 15 },
    ],
  });

  readonly orderForm = form(this.model, p => {
    apply(p.address, addressSchema);
    minLength(p.items, 1, { message: () => tr('Mindestens eine Position erforderlich (minLength).', 'At least one item is required (minLength).') });
    applyEach(p.items, itemSchema);
  });

  readonly total = computed(() => this.model().items.reduce((sum, item) => sum + (item.qty || 0) * (item.price || 0), 0));
  readonly modelJson = computed(() => JSON.stringify(this.model(), null, 2));

  readonly flow = [
    { label: 'items[]', value: () => `${this.model().items.length} items`, kind: 'input' as const },
    { label: 'apply + applyEach', caption: 'addressSchema / itemSchema', value: () => (this.orderForm().valid() ? 'valid' : `${this.orderForm().errorSummary().length} err`), kind: 'transform' as const },
    { label: 'total()', value: () => `${this.total()} €`, kind: 'output' as const },
  ];

  addItem() {
    this.model.update(m => ({ ...m, items: [...m.items, { title: '', qty: 1, price: 25 }] }));
  }

  removeItem(index: number) {
    this.model.update(m => ({ ...m, items: m.items.filter((_, i) => i !== index) }));
  }
}

/* -------------------------------------------------------------------------- */
/* 3. applyWhen – Bedingte Schemas + disabled / hidden / readonly             */
/* -------------------------------------------------------------------------- */

@Component({
  selector: 'demo-apply-when',
  imports: [FormField, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <fieldset class="form-fieldset">
          <legend>{{ tr('Lieferart', 'Delivery method') }} (<code>hidden</code> + <code>applyWhen</code>)</legend>
          <div class="radio-row">
            <label class="radio-opt"><input type="radio" [formField]="checkoutForm.delivery" value="pickup"> {{ tr('Abholung', 'Pickup') }}</label>
            <label class="radio-opt"><input type="radio" [formField]="checkoutForm.delivery" value="shipping"> {{ tr('Versand', 'Shipping') }}</label>
          </div>
          @if (!checkoutForm.address().hidden()) {
            <div class="form-row-2">
              <div class="field">
                <label class="field-label" for="aw-street">{{ tr('Straße *', 'Street *') }}</label>
                <input id="aw-street" type="text" [formField]="checkoutForm.address.street"
                       [attr.aria-invalid]="checkoutForm.address.street().touched() && checkoutForm.address.street().invalid() ? 'true' : 'false'">
                @if (checkoutForm.address.street().touched() && checkoutForm.address.street().invalid()) {
                  <span class="field-error"><span aria-hidden="true">⚠</span> {{ checkoutForm.address.street().errors()[0].message }}</span>
                }
              </div>
              <div class="field">
                <label class="field-label" for="aw-city">{{ tr('Ort *', 'City *') }}</label>
                <input id="aw-city" type="text" [formField]="checkoutForm.address.city"
                       [attr.aria-invalid]="checkoutForm.address.city().touched() && checkoutForm.address.city().invalid() ? 'true' : 'false'">
                @if (checkoutForm.address.city().touched() && checkoutForm.address.city().invalid()) {
                  <span class="field-error"><span aria-hidden="true">⚠</span> {{ checkoutForm.address.city().errors()[0].message }}</span>
                }
              </div>
            </div>
          } @else {
            <p class="demo-note">{{ tr('Adresse ist hidden() – per @if ausgeblendet und aus der Parent-Validierung ausgeschlossen.', 'Address is hidden() – omitted via @if and excluded from parent validation.') }}</p>
          }
        </fieldset>

        <div class="field">
          <label class="check" for="aw-biz">
            <input id="aw-biz" type="checkbox" [formField]="checkoutForm.business">
            <span>{{ tr('Geschäftskunde (aktiviert USt-IdNr.)', 'Business customer (enables VAT ID)') }}</span>
          </label>
        </div>

        <div class="field">
          <label class="field-label" for="aw-vat">{{ tr('USt-IdNr.', 'VAT ID') }} <code>disabled({{ '{' }} when {{ '}' }})</code></label>
          <span id="aw-vat-hint" class="field-hint">{{ tr('Format: DE + 9 Ziffern (z. B. DE123456789)', 'Format: DE + 9 digits (e.g. DE123456789)') }}</span>
          <input id="aw-vat" type="text" autocorrect="off" autocapitalize="characters" spellcheck="false"
                 [formField]="checkoutForm.vatId" aria-describedby="aw-vat-hint"
                 [attr.aria-invalid]="checkoutForm.vatId().touched() && checkoutForm.vatId().invalid() ? 'true' : 'false'"
                 placeholder="DE123456789">
          @for (reason of checkoutForm.vatId().disabledReasons(); track reason.message) {
            <span class="demo-note">🔒 {{ reason.message }}</span>
          }
          @if (!checkoutForm.vatId().disabled() && checkoutForm.vatId().touched() && checkoutForm.vatId().invalid()) {
            <span class="field-error"><span aria-hidden="true">⚠</span> {{ checkoutForm.vatId().errors()[0].message }}</span>
          }
        </div>

        <div class="field">
          <label class="check" for="aw-lock">
            <input id="aw-lock" type="checkbox" [formField]="checkoutForm.locked">
            <span>{{ tr('Bestellreferenz sperren', 'Lock order reference') }} (<code>readonly</code>)</span>
          </label>
          <label class="sr-only" for="aw-ref">{{ tr('Bestellreferenz', 'Order reference') }}</label>
          <input id="aw-ref" type="text" [formField]="checkoutForm.orderRef">
        </div>
      </form>

      <div class="demo-output">
        <span class="stat-label">{{ tr('Formular- & Verfügbarkeitszustand', 'Form & availability state') }}</span>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="checkoutForm().valid() ? 'valid' : 'invalid'">form.valid(): {{ checkoutForm().valid() }}</span>
          <span class="state-pill sm" [attr.data-state]="checkoutForm.address().hidden() ? 'info' : null">address.hidden(): {{ checkoutForm.address().hidden() }}</span>
          <span class="state-pill sm" [attr.data-state]="checkoutForm.vatId().disabled() ? 'info' : null">vatId.disabled(): {{ checkoutForm.vatId().disabled() }}</span>
          <span class="state-pill sm" [attr.data-state]="checkoutForm.orderRef().readonly() ? 'info' : null">orderRef.readonly(): {{ checkoutForm.orderRef().readonly() }}</span>
        </div>
        <p class="demo-note">
          {{ tr('Schalte zwischen Abholung und Versand um: Bei „Abholung“ bleibt das Formular gültig, obwohl die Adressfelder leer sind.', 'Toggle between Pickup and Shipping: under “Pickup”, the form stays valid even while the address fields are empty.') }}
        </p>
        <pre class="json-out">{{ modelJson() }}</pre>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class ApplyWhenDemo {
  readonly tr = tr;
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
    applyWhen(p.address, ({ valueOf }) => valueOf(p.delivery) === 'shipping', addressSchema);

    disabled(p.vatId, {
      when: ({ valueOf }) => (valueOf(p.business) ? false : tr('Nur für Geschäftskunden aktiv', 'Business customers only')),
    });
    required(p.vatId, {
      when: ({ valueOf }) => valueOf(p.business),
      message: () => tr('USt-IdNr. erforderlich.', 'VAT ID is required.'),
    });
    pattern(p.vatId, /^DE\d{9}$/, {
      message: () => tr('Format: DE gefolgt von 9 Ziffern.', 'Format: DE followed by 9 digits.'),
    });

    readonlyRule(p.orderRef, { when: ({ valueOf }) => valueOf(p.locked) });
  });

  readonly modelJson = computed(() => JSON.stringify(this.model(), null, 2));

  readonly flow = [
    { label: 'delivery / business', value: () => `${this.model().delivery} · biz=${this.model().business}`, kind: 'input' as const },
    { label: 'applyWhen', caption: 'hidden / disabled / readonly', value: () => (this.checkoutForm.address().hidden() ? 'hidden' : 'active'), kind: 'transform' as const },
    { label: 'checkoutForm().valid()', value: () => this.checkoutForm().valid(), kind: 'output' as const },
  ];
}

/* -------------------------------------------------------------------------- */
/* 4. validateTree – Custom- & Cross-Field-Validierung                        */
/* -------------------------------------------------------------------------- */

@Component({
  selector: 'demo-validate-tree',
  imports: [FormField, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <div class="field">
          <label class="field-label" for="vt-pw">{{ tr('Neues Passwort', 'New password') }} (<code>validate</code>)</label>
          <span id="vt-pw-hint" class="field-hint">{{ tr('Mindestens 8 Zeichen und mindestens 1 Ziffer.', 'At least 8 characters and at least 1 digit.') }}</span>
          <input id="vt-pw" type="password" autocomplete="new-password" [formField]="securityForm.password"
                 aria-describedby="vt-pw-hint"
                 [attr.aria-invalid]="securityForm.password().touched() && securityForm.password().invalid() ? 'true' : 'false'">
          @if (securityForm.password().touched() && securityForm.password().invalid()) {
            <span class="field-error"><span aria-hidden="true">⚠</span> {{ securityForm.password().errors()[0].message }}</span>
          }
        </div>

        <div class="field">
          <label class="field-label" for="vt-confirm">{{ tr('Passwort bestätigen', 'Confirm password') }} (<code>validateTree → confirm</code>)</label>
          <input id="vt-confirm" type="password" autocomplete="new-password" [formField]="securityForm.confirm"
                 [attr.aria-invalid]="securityForm.confirm().touched() && securityForm.confirm().invalid() ? 'true' : 'false'">
          @if (securityForm.confirm().touched() && securityForm.confirm().invalid()) {
            <span class="field-error"><span aria-hidden="true">⚠</span> {{ securityForm.confirm().errors()[0].message }}</span>
          }
        </div>

        <hr class="sep">

        <div class="form-row-2">
          <div class="field">
            <label class="field-label" for="vt-start">{{ tr('Startdatum', 'Start date') }}</label>
            <input id="vt-start" type="date" [formField]="securityForm.startDate">
          </div>
          <div class="field">
            <label class="field-label" for="vt-end">{{ tr('Enddatum', 'End date') }} (<code>→ endDate</code>)</label>
            <input id="vt-end" type="date" [formField]="securityForm.endDate"
                   [attr.aria-invalid]="securityForm.endDate().invalid() ? 'true' : 'false'">
            @if (securityForm.endDate().invalid()) {
              <span class="field-error"><span aria-hidden="true">⚠</span> {{ securityForm.endDate().errors()[0].message }}</span>
            }
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-ghost btn-sm" (click)="fillMismatch()">{{ tr('Mismatch testen', 'Test mismatch') }}</button>
          <button type="button" class="btn btn-sm" (click)="fillValid()">{{ tr('Alles gültig', 'Make all valid') }}</button>
        </div>
      </form>

      <div class="demo-output">
        <span class="stat-label">{{ tr('Wo landen gezielte Fehler?', 'Where do targeted errors land?') }}</span>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="securityForm().valid() ? 'valid' : 'invalid'">form.valid(): {{ securityForm().valid() }}</span>
          <span class="state-pill sm">root errors(): {{ securityForm().errors().length }}</span>
          <span class="state-pill sm" [attr.data-state]="securityForm.confirm().errors().length ? 'invalid' : 'valid'">confirm.errors(): {{ securityForm.confirm().errors().length }}</span>
          <span class="state-pill sm" [attr.data-state]="securityForm.endDate().errors().length ? 'invalid' : 'valid'">endDate.errors(): {{ securityForm.endDate().errors().length }}</span>
        </div>
        <p class="demo-note">
          {{ tr('Beachte: root errors() bleibt 0 – die Cross-Field-Fehler erscheinen direkt auf confirm() bzw. endDate() sowie in errorSummary().', 'Notice: root errors() stays 0 – the cross-field errors attach straight to confirm() and endDate() as well as errorSummary().') }}
        </p>
        <ol class="log" [attr.aria-label]="tr('Aktive Fehler', 'Active errors')">
          @for (e of securityForm().errorSummary(); track $index) {
            <li>[{{ e.kind }}] {{ e.message }}</li>
          } @empty {
            <li>{{ tr('Keine Fehler – alle Regeln erfüllt.', 'No errors – all rules satisfied.') }}</li>
          }
        </ol>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class ValidateTreeDemo {
  readonly tr = tr;
  readonly model = signal({
    password: 'signals22',
    confirm: 'signals21',
    startDate: '2026-06-10',
    endDate: '2026-06-05',
  });

  readonly securityForm = form(this.model, p => {
    required(p.password, { message: () => tr('Passwort erforderlich.', 'Password is required.') });
    validate(p.password, ({ value }) => {
      const v = value();
      if (v && (v.length < 8 || !/\d/.test(v))) {
        return { kind: 'weak', message: tr('Mindestens 8 Zeichen und 1 Ziffer.', 'At least 8 characters and 1 digit.') };
      }
      return undefined;
    });
    required(p.confirm, { message: () => tr('Bitte Passwort wiederholen.', 'Please repeat the password.') });

    validateTree(p, ({ valueOf, fieldTreeOf }) => {
      const errors: ValidationError.WithFieldTree[] = [];
      const pw = valueOf(p.password);
      const confirm = valueOf(p.confirm);
      if (confirm && pw !== confirm) {
        errors.push({
          fieldTree: fieldTreeOf(p.confirm),
          kind: 'mismatch',
          message: tr('Passwörter stimmen nicht überein.', 'Passwords do not match.'),
        });
      }
      const start = valueOf(p.startDate);
      const end = valueOf(p.endDate);
      if (start && end && end < start) {
        errors.push({
          fieldTree: fieldTreeOf(p.endDate),
          kind: 'dateOrder',
          message: tr('Enddatum muss nach dem Startdatum liegen.', 'End date must be on or after start date.'),
        });
      }
      return errors;
    });
  });

  readonly flow = [
    { label: 'pw / dates', value: () => `${this.model().startDate} → ${this.model().endDate}`, kind: 'input' as const },
    { label: 'validateTree', caption: 'fieldTreeOf(p.confirm / p.endDate)', value: () => `${this.securityForm().errorSummary().length} err`, kind: 'transform' as const },
    { label: 'child.errors()', value: () => `confirm:${this.securityForm.confirm().errors().length} end:${this.securityForm.endDate().errors().length}`, kind: 'output' as const },
  ];

  constructor() {
    this.securityForm.confirm().markAsTouched();
  }

  fillMismatch() {
    this.model.set({ password: 'signals22', confirm: 'anders99', startDate: '2026-06-10', endDate: '2026-06-05' });
    this.securityForm().markAsTouched();
  }

  fillValid() {
    this.model.set({ password: 'signals22', confirm: 'signals22', startDate: '2026-06-10', endDate: '2026-06-20' });
    this.securityForm().markAsTouched();
  }
}

/* -------------------------------------------------------------------------- */
/* 5. validateAsync – Resource-basierte Async-Validierung                     */
/* -------------------------------------------------------------------------- */

const TAKEN_USERNAMES = new Set(['admin', 'angular', 'signals', 'ada']);

@Component({
  selector: 'demo-validate-async',
  imports: [FormField, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <div class="field">
          <label class="field-label" for="va-user">{{ tr('Benutzername', 'Username') }} (<code>debounce: 400</code>)</label>
          <span id="va-hint" class="field-hint">{{ tr('Mind. 3 Zeichen. Belegt: admin, angular, signals, ada.', 'At least 3 chars. Taken: admin, angular, signals, ada.') }}</span>
          <input id="va-user" type="text" autocomplete="username" autocorrect="off" autocapitalize="none" spellcheck="false"
                 [formField]="userForm.username" aria-describedby="va-hint"
                 [attr.aria-invalid]="userForm.username().invalid() ? 'true' : 'false'"
                 [placeholder]="tr('z. B. angular oder grace', 'e.g. angular or grace')">
          @if (userForm.username().pending()) {
            <span class="field-pending" role="status">⏳ {{ tr('Server-Prüfung läuft … (valid=false UND invalid=false!)', 'Checking with server … (valid=false AND invalid=false!)') }}</span>
          } @else if (userForm.username().invalid()) {
            <span class="field-error" role="status"><span aria-hidden="true">⚠</span> {{ userForm.username().errors()[0].message }}</span>
          } @else if (userForm.username().valid()) {
            <span class="field-ok" role="status">✓ {{ tr('Benutzername ist frei.', 'Username is available.') }}</span>
          }
        </div>

        <label class="check" for="va-err">
          <input id="va-err" type="checkbox" [checked]="simulateError()" (change)="toggleError($any($event.target).checked)">
          <span>{{ tr('Netzwerkfehler simulieren (onError)', 'Simulate network error (onError)') }}</span>
        </label>

        <div class="btn-row">
          <button type="button" class="btn btn-ghost btn-sm" (click)="pick('ab')">"ab" ({{ tr('Sync-Fehler → 0 Requests', 'sync error → 0 requests') }})</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="pick('angular')">"angular" ({{ tr('belegt', 'taken') }})</button>
          <button type="button" class="btn btn-sm" (click)="pick('grace')">"grace" ({{ tr('frei', 'free') }})</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="userForm.username().reloadValidation()">reloadValidation()</button>
        </div>
      </form>

      <div class="demo-output">
        <span class="stat-label">{{ tr('Drei Zustände sauber getrennt', 'Three distinct states') }}</span>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="userForm.username().pending() ? 'pending' : null">pending: {{ userForm.username().pending() }}</span>
          <span class="state-pill sm" [attr.data-state]="userForm.username().valid() ? 'valid' : null">valid: {{ userForm.username().valid() }}</span>
          <span class="state-pill sm" [attr.data-state]="userForm.username().invalid() ? 'invalid' : null">invalid: {{ userForm.username().invalid() }}</span>
          <span class="state-pill sm" data-state="info">{{ tr('Anfragen', 'Requests') }}: {{ requests() }}</span>
        </div>
        <ol class="log" [attr.aria-label]="tr('Prüfprotokoll', 'Check log')">
          @for (line of log(); track $index) {
            <li>{{ text(line) }}</li>
          } @empty {
            <li>{{ tr('Noch keine Server-Anfrage abgesetzt.', 'No server request sent yet.') }}</li>
          }
        </ol>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class ValidateAsyncDemo {
  readonly tr = tr;
  readonly text = text;
  readonly model = signal({ username: 'ab' });
  readonly simulateError = signal(false);
  readonly requests = signal(0);
  readonly log = signal<LocalText[]>([]);

  readonly userForm = form(this.model, p => {
    required(p.username, { message: () => tr('Benutzername erforderlich.', 'Username is required.') });
    minLength(p.username, 3, {
      message: () => tr('Mindestens 3 Zeichen (Sync-Regel blockiert Async-Check).', 'At least 3 characters (sync rule skips async check).'),
    });

    validateAsync(p.username, {
      params: ({ value }) => value().trim().toLowerCase(),
      debounce: 400,
      factory: params =>
        resource({
          params,
          loader: ({ params: name, abortSignal }) =>
            new Promise<boolean>((resolve, reject) => {
              const fail = untracked(() => this.simulateError());
              const reqNo = untracked(() => {
                this.requests.update(n => n + 1);
                return this.requests();
              });
              this.pushLog(() => tr(`#${reqNo} Prüfe „${name}“ …`, `#${reqNo} Checking "${name}" …`));
              const timer = setTimeout(() => {
                if (fail) {
                  this.pushLog(() => tr(`#${reqNo} Netzwerkfehler → onError()`, `#${reqNo} Network error → onError()`));
                  reject(new Error('Simulated network error'));
                  return;
                }
                const taken = TAKEN_USERNAMES.has(name);
                this.pushLog(() =>
                  tr(`#${reqNo} Ergebnis „${name}“: ${taken ? 'belegt' : 'verfügbar'}`, `#${reqNo} Result "${name}": ${taken ? 'taken' : 'available'}`),
                );
                resolve(taken);
              }, 650);
              abortSignal.addEventListener(
                'abort',
                () => {
                  clearTimeout(timer);
                  this.pushLog(() => tr(`#${reqNo} Abgebrochen (AbortSignal)`, `#${reqNo} Aborted (AbortSignal)`));
                },
                { once: true },
              );
            }),
        }),
      onSuccess: taken =>
        taken ? { kind: 'taken', message: tr('Benutzername ist bereits vergeben.', 'Username is already taken.') } : undefined,
      onError: () => ({
        kind: 'network',
        message: tr('Server-Prüfung fehlgeschlagen (onError).', 'Server check failed (onError).'),
      }),
    });
  });

  readonly flow = [
    { label: 'username', value: () => this.model().username || '∅', kind: 'input' as const },
    {
      label: 'validateAsync',
      caption: 'sync → debounce → resource',
      value: () => (this.userForm.username().pending() ? 'pending …' : this.userForm.username().valid() ? 'valid' : 'invalid'),
      kind: 'transform' as const,
    },
    { label: 'requests()', value: () => this.requests(), kind: 'output' as const },
  ];

  private pushLog(entry: LocalText) {
    untracked(() => this.log.update(l => [entry, ...l].slice(0, 7)));
  }

  pick(name: string) {
    this.model.set({ username: name });
    this.userForm.username().markAsTouched();
  }

  toggleError(checked: boolean) {
    this.simulateError.set(checked);
    this.userForm.username().reloadValidation();
  }
}

/* -------------------------------------------------------------------------- */
/* 6. submit – FormRoot, submitting(), onInvalid + Server-Fehler              */
/* -------------------------------------------------------------------------- */

@Component({
  selector: 'demo-submit',
  imports: [FormField, FormRoot, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" [formRoot]="bookingForm">
        <div class="field">
          <label class="field-label" for="sub-email">{{ tr('E-Mail', 'Email') }} <span aria-hidden="true">*</span></label>
          <span id="sub-email-hint" class="field-hint">{{ tr('Leer lassen & absenden: onInvalid fokussiert dieses Feld automatisch.', 'Leave empty & submit: onInvalid automatically focuses this field.') }}</span>
          <input id="sub-email" type="email" autocomplete="email" autocorrect="off" autocapitalize="none" spellcheck="false"
                 [formField]="bookingForm.email" aria-describedby="sub-email-hint"
                 [attr.aria-invalid]="bookingForm.email().touched() && bookingForm.email().invalid() ? 'true' : 'false'"
                 placeholder="ada@example.com">
          @if (bookingForm.email().touched() && bookingForm.email().invalid()) {
            <span class="field-error"><span aria-hidden="true">⚠</span> {{ bookingForm.email().errors()[0].message }}</span>
          }
        </div>

        <div class="field">
          <label class="field-label" for="sub-coupon">{{ tr('Gutscheincode (optional)', 'Coupon code (optional)') }}</label>
          <span id="sub-coupon-hint" class="field-hint">{{ tr('„EXPIRED“ erzeugt einen Server-Fehler direkt auf diesem Feld.', '“EXPIRED” triggers a server error targeted directly to this field.') }}</span>
          <input id="sub-coupon" type="text" autocorrect="off" autocapitalize="characters" spellcheck="false"
                 [formField]="bookingForm.coupon" aria-describedby="sub-coupon-hint"
                 [attr.aria-invalid]="bookingForm.coupon().invalid() ? 'true' : 'false'"
                 placeholder="EXPIRED / SIGNALS22">
          @if (bookingForm.coupon().invalid()) {
            <span class="field-error"><span aria-hidden="true">⚠</span> {{ bookingForm.coupon().errors()[0].message }}</span>
          }
        </div>

        <div class="btn-row">
          <button type="submit" class="btn" [disabled]="bookingForm().submitting()">
            {{ bookingForm().submitting() ? tr('Wird gesendet …', 'Submitting …') : tr('Buchung absenden', 'Submit booking') }}
          </button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="presetServerError()">{{ tr('Server-Fehler-Fall', 'Server error case') }}</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="presetSuccess()">{{ tr('Erfolgs-Fall', 'Success case') }}</button>
        </div>
      </form>

      <div class="demo-output">
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="bookingForm().submitting() ? 'submitting' : 'info'">submitting: {{ bookingForm().submitting() }}</span>
          <span class="state-pill sm" [attr.data-state]="bookingForm().valid() ? 'valid' : 'invalid'">valid: {{ bookingForm().valid() }}</span>
          <span class="state-pill sm">action runs: {{ actionRuns() }}</span>
        </div>
        @if (banner(); as b) {
          <div class="status-banner" [class.is-ok]="b.kind === 'ok'" [class.is-err]="b.kind === 'err'" role="status">
            {{ text(b.msg) }}
          </div>
        }
        <ol class="log" [attr.aria-label]="tr('Submit-Protokoll', 'Submit log')">
          @for (line of log(); track $index) {
            <li>{{ text(line) }}</li>
          } @empty {
            <li>{{ tr('Klicke „Buchung absenden“ zum Testen.', 'Click “Submit booking” to test.') }}</li>
          }
        </ol>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class SubmitDemo {
  readonly tr = tr;
  readonly text = text;
  readonly model = signal({ email: '', coupon: 'EXPIRED' });
  readonly actionRuns = signal(0);
  readonly banner = signal<{ kind: 'ok' | 'err'; msg: LocalText } | null>(null);
  readonly log = signal<LocalText[]>([]);

  readonly bookingForm = form(
    this.model,
    p => {
      required(p.email, { message: () => tr('Bitte eine E-Mail-Adresse eingeben.', 'Please enter an email address.') });
      email(p.email, { message: () => tr('Ungültiges E-Mail-Format.', 'Invalid email format.') });
    },
    {
      submission: {
        action: async f => {
          this.actionRuns.update(n => n + 1);
          const run = this.actionRuns();
          this.banner.set(null);
          this.pushLog(() => tr(`#${run} action() gestartet (submitting = true) …`, `#${run} action() started (submitting = true) …`));
          await new Promise(r => setTimeout(r, 750));
          const code = f().value().coupon.trim().toUpperCase();
          if (code === 'EXPIRED') {
            this.pushLog(() => tr(`#${run} Server meldet Fehler auf fieldTree: f.coupon`, `#${run} Server returned error on fieldTree: f.coupon`));
            this.banner.set({
              kind: 'err',
              msg: () => tr('Server-Fehler direkt an f.coupon gebunden.', 'Server error attached directly to f.coupon.'),
            });
            return [
              {
                fieldTree: f.coupon,
                kind: 'server',
                message: tr('Gutscheincode „EXPIRED“ ist abgelaufen.', 'Coupon code “EXPIRED” has expired.'),
              },
            ];
          }
          this.pushLog(() => tr(`#${run} Erfolgreich gespeichert!`, `#${run} Saved successfully!`));
          this.banner.set({
            kind: 'ok',
            msg: () => tr(`Buchung für ${f().value().email} gespeichert.`, `Booking saved for ${f().value().email}.`),
          });
          return undefined;
        },
        onInvalid: f => {
          const first = f().errorSummary()[0];
          first?.fieldTree().focusBoundControl();
          this.pushLog(() =>
            tr('onInvalid() → Fokus per focusBoundControl() auf erstes Fehlerfeld gesetzt.', 'onInvalid() → moved focus to first invalid field via focusBoundControl().'),
          );
          this.banner.set({
            kind: 'err',
            msg: () => tr('Client-Validierung fehlgeschlagen – erstes ungültiges Feld fokussiert.', 'Client validation failed – focused first invalid field.'),
          });
        },
      },
    },
  );

  readonly flow = [
    { label: '[formRoot]', value: () => this.model().email || '∅', kind: 'input' as const },
    { label: 'submit()', caption: 'action / onInvalid', value: () => (this.bookingForm().submitting() ? 'submitting …' : `runs: ${this.actionRuns()}`), kind: 'transform' as const },
    { label: 'coupon.errors()', value: () => this.bookingForm.coupon().errors()[0]?.kind ?? 'none', kind: 'output' as const },
  ];

  private pushLog(entry: LocalText) {
    this.log.update(l => [entry, ...l].slice(0, 6));
  }

  presetServerError() {
    this.model.set({ email: 'ada@example.com', coupon: 'EXPIRED' });
    this.banner.set(null);
  }

  presetSuccess() {
    this.model.set({ email: 'ada@example.com', coupon: 'SIGNALS22' });
    this.banner.set(null);
  }
}

/* -------------------------------------------------------------------------- */
/* 7. transformedValue – Custom Control mit FormValueControl                  */
/* -------------------------------------------------------------------------- */

@Component({
  selector: 'demo-euro-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="custom-input-wrap">
      <input #inp type="text" inputmode="decimal" autocorrect="off" autocapitalize="none" spellcheck="false"
             [id]="inputId()"
             [value]="raw()"
             [disabled]="disabled()"
             [required]="required()"
             [attr.aria-invalid]="touched() && invalid() ? 'true' : 'false'"
             [attr.aria-describedby]="describedBy() || null"
             (input)="raw.set($any($event.target).value)"
             (blur)="touch.emit()"
             placeholder="19,90">
      <span class="custom-input-unit" aria-hidden="true">EUR</span>
    </div>
  `,
})
export class DemoEuroInput implements FormValueControl<number | null> {
  readonly value = model.required<number | null>();
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly required = input(false);
  readonly touch = output<void>();

  readonly inputId = input('tv-amount');
  readonly describedBy = input<string | null>(null);
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inp');

  protected readonly raw = transformedValue<number | null, string>(this.value, {
    parse: textValue => {
      const clean = textValue.trim().replace(',', '.');
      if (!clean) return { value: null };
      const parsed = Number(clean);
      if (!Number.isFinite(parsed)) {
        return {
          error: {
            kind: 'parse',
            message: tr(`„${textValue}“ ist kein gültiger Betrag.`, `“${textValue}” is not a valid amount.`),
          },
        };
      }
      return { value: Math.round(parsed * 100) / 100 };
    },
    format: num => (num === null ? '' : num.toFixed(2).replace('.', ',')),
  });

  focus(options?: FocusOptions) {
    this.inputEl()?.nativeElement.focus(options);
  }
}

@Component({
  selector: 'demo-transformed-value',
  imports: [FormField, DemoEuroInput, SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <div class="field">
          <label class="field-label" for="tv-amount">{{ tr('Rechnungsbetrag (Custom FormValueControl)', 'Invoice amount (custom FormValueControl)') }}</label>
          <span id="tv-hint" class="field-hint">{{ tr('Komma oder Punkt erlaubt (z. B. 19,90). Teste „abc“ für automatische parseErrors!', 'Comma or dot accepted (e.g. 19,90). Try “abc” for automatic parseErrors!') }}</span>
          <demo-euro-input inputId="tv-amount" [describedBy]="invoiceForm.amount().touched() && invoiceForm.amount().invalid() ? 'tv-hint tv-err' : 'tv-hint'"
                           [formField]="invoiceForm.amount" />
          @if (invoiceForm.amount().touched() && invoiceForm.amount().invalid()) {
            <span id="tv-err" class="field-error"><span aria-hidden="true">⚠</span> {{ invoiceForm.amount().errors()[0].message }}</span>
          }
        </div>

        <label class="check" for="tv-dis">
          <input id="tv-dis" type="checkbox" [checked]="locked()" (change)="locked.set($any($event.target).checked)">
          <span>{{ tr('Feld sperren – [formField] bindet disabled() automatisch ans Custom Control', 'Disable field – [formField] auto-binds disabled() onto custom control') }}</span>
        </label>

        <div class="btn-row">
          <button type="button" class="btn btn-sm" (click)="setModel(49.9)">model = 49.9</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="setModel(2)">model = 2 (&lt; min)</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="invoiceForm.amount().focusBoundControl()">focusBoundControl()</button>
        </div>
      </form>

      <div class="demo-output">
        <div class="pair">
          <div>
            <span class="stat-label">model().amount (number | null)</span>
            <output class="stat stat-sm is-accent">{{ model().amount === null ? 'null' : model().amount }}</output>
          </div>
          <div>
            <span class="stat-label">{{ tr('Typ im Modell', 'Model typeof') }}</span>
            <output class="stat stat-sm">{{ model().amount === null ? 'null' : 'number' }}</output>
          </div>
        </div>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="invoiceForm.amount().valid() ? 'valid' : 'invalid'">valid: {{ invoiceForm.amount().valid() }}</span>
          <span class="state-pill sm">touched: {{ invoiceForm.amount().touched() }}</span>
          <span class="state-pill sm">disabled: {{ invoiceForm.amount().disabled() }}</span>
        </div>
        <ol class="log" [attr.aria-label]="tr('Feld-Fehler', 'Field errors')">
          @for (e of invoiceForm.amount().errors(); track $index) {
            <li>[{{ e.kind }}] {{ e.message }}</li>
          } @empty {
            <li>{{ tr('Keine Parse- oder Schema-Fehler.', 'No parse or schema errors.') }}</li>
          }
        </ol>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class TransformedValueDemo {
  readonly tr = tr;
  readonly locked = signal(false);
  readonly model = signal<{ amount: number | null }>({ amount: 19.9 });

  readonly invoiceForm = form(this.model, p => {
    required(p.amount, { message: () => tr('Betrag ist erforderlich.', 'Amount is required.') });
    min(p.amount, 5, { message: () => tr('Mindestbetrag ist 5,00 €.', 'Minimum amount is €5.00.') });
    disabled(p.amount, { when: () => this.locked() });
  });

  readonly flow = [
    { label: 'raw (string)', value: () => (this.model().amount === null ? '""' : `${this.model().amount}`), kind: 'input' as const },
    { label: 'transformedValue', caption: 'parse ↔ format + parseErrors', value: () => (this.invoiceForm.amount().valid() ? 'ok' : this.invoiceForm.amount().errors()[0]?.kind ?? 'err'), kind: 'transform' as const },
    { label: 'model().amount', value: () => this.model().amount, kind: 'output' as const },
  ];

  setModel(amount: number) {
    this.model.set({ amount });
    this.invoiceForm.amount().markAsTouched();
  }
}

/* -------------------------------------------------------------------------- */
/* 8. compatForm – Top-down & Bottom-up Migration von Reactive Forms          */
/* -------------------------------------------------------------------------- */

@Component({
  selector: 'demo-compat-form',
  imports: [FormField, ReactiveFormsModule, SignalFlow],
  providers: [provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls form-stack ng-status-demo">
        <div class="seg" role="group" [attr.aria-label]="tr('Migrationsrichtung', 'Migration direction')">
          <button type="button" [attr.aria-pressed]="mode() === 'top-down'" (click)="mode.set('top-down')">
            Top-down (compatForm)
          </button>
          <button type="button" [attr.aria-pressed]="mode() === 'bottom-up'" (click)="mode.set('bottom-up')">
            Bottom-up (SignalFormControl)
          </button>
        </div>

        @if (mode() === 'top-down') {
          <form class="form-stack" novalidate (submit)="$event.preventDefault()">
            <div class="field">
              <label class="field-label" for="cf-name">{{ tr('Name (migriert → [formField])', 'Name (migrated → [formField])') }}</label>
              <input id="cf-name" type="text" [formField]="profileForm.name"
                     [attr.aria-invalid]="profileForm.name().touched() && profileForm.name().invalid() ? 'true' : 'false'"
                     [attr.aria-describedby]="profileForm.name().touched() && profileForm.name().invalid() ? 'cf-name-err' : null">
              @if (profileForm.name().touched() && profileForm.name().invalid()) {
                <span id="cf-name-err" class="field-error"><span aria-hidden="true">⚠</span> {{ profileForm.name().errors()[0].message }}</span>
              }
            </div>

            <div class="field">
              <label class="field-label" for="cf-email">{{ tr('E-Mail (Legacy → [formControl])', 'Email (legacy → [formControl])') }}</label>
              <span id="cf-email-hint" class="field-hint">{{ tr('Bestehendes FormControl mit Validators.email – eingebettet in compatForm.', 'Existing FormControl with Validators.email – embedded inside compatForm.') }}</span>
              <input id="cf-email" type="email" autocorrect="off" autocapitalize="none" spellcheck="false"
                     [formControl]="profileForm.legacyEmail().control()"
                     [attr.aria-invalid]="profileForm.legacyEmail().touched() && profileForm.legacyEmail().invalid() ? 'true' : 'false'"
                     [attr.aria-describedby]="profileForm.legacyEmail().touched() && profileForm.legacyEmail().invalid() ? 'cf-email-hint cf-email-err' : 'cf-email-hint'">
              @if (profileForm.legacyEmail().touched() && profileForm.legacyEmail().invalid()) {
                <span id="cf-email-err" class="field-error"><span aria-hidden="true">⚠</span> {{ tr('Ungültige E-Mail (Reactive Validator).', 'Invalid email (Reactive validator).') }}</span>
              }
            </div>

            <div class="btn-row">
              <button type="button" class="btn btn-ghost btn-sm" (click)="resetCompat()">reset()</button>
            </div>
          </form>
        } @else {
          <form class="form-stack" [formGroup]="legacyGroup" novalidate (submit)="$event.preventDefault()">
            <div class="field">
              <label class="field-label" for="bu-name">{{ tr('Name (SignalFormControl im FormGroup)', 'Name (SignalFormControl inside FormGroup)') }}</label>
              <input id="bu-name" type="text" [formField]="legacyGroup.controls.name.fieldTree"
                     [attr.aria-invalid]="bottomUp().nameTouched && bottomUp().nameInvalid ? 'true' : 'false'"
                     [attr.aria-describedby]="bottomUp().nameTouched && bottomUp().nameInvalid ? 'bu-name-err' : null">
              @if (bottomUp().nameTouched && bottomUp().nameInvalid) {
                <span id="bu-name-err" class="field-error"><span aria-hidden="true">⚠</span> {{ legacyGroup.controls.name.fieldTree().errors()[0]?.message }}</span>
              }
            </div>

            <div class="field">
              <label class="field-label" for="bu-role">{{ tr('Rolle (klassisches FormControl)', 'Role (classic FormControl)') }}</label>
              <input id="bu-role" type="text" formControlName="role">
            </div>

            <p class="demo-note">
              {{ tr('NG_STATUS_CLASSES ist aktiv: Das Signal-Feld erhält wie gewohnt .ng-valid / .ng-invalid / .ng-touched.', 'NG_STATUS_CLASSES is enabled: the signal field receives .ng-valid / .ng-invalid / .ng-touched just like Reactive Forms.') }}
            </p>
          </form>
        }
      </div>

      <div class="demo-output">
        @if (mode() === 'top-down') {
          <div class="badge-row">
            <span class="state-pill sm" [attr.data-state]="profileForm().valid() ? 'valid' : 'invalid'">valid: {{ profileForm().valid() }}</span>
            <span class="state-pill sm" [attr.data-state]="profileForm().dirty() ? 'info' : null">dirty: {{ profileForm().dirty() }}</span>
            <span class="state-pill sm">errors: {{ profileForm().errorSummary().length }}</span>
          </div>
          <span class="stat-label">extractValue(profileForm)</span>
          <pre class="json-out">{{ fullExtractJson() }}</pre>
          <span class="stat-label">extractValue(profileForm, {{ '{' }} dirty: true {{ '}' }})</span>
          <pre class="json-out">{{ dirtyExtractJson() }}</pre>
        } @else {
          <div class="badge-row">
            <span class="state-pill sm" [attr.data-state]="bottomUp().valid ? 'valid' : 'invalid'">FormGroup.valid: {{ bottomUp().valid }}</span>
            <span class="state-pill sm">SignalFormControl.valid: {{ bottomUp().nameValid }}</span>
          </div>
          <span class="stat-label">legacyGroup.getRawValue()</span>
          <pre class="json-out">{{ bottomUp().json }}</pre>
          <p class="demo-note">
            {{ tr('Änderungen am SignalFormControl propagieren Status und Werte automatisch an die umgebende FormGroup.', 'Changes on SignalFormControl automatically propagate validity and values to the enclosing FormGroup.') }}
          </p>
        }
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class CompatFormDemo {
  readonly tr = tr;
  readonly mode = signal<'top-down' | 'bottom-up'>('top-down');

  // Top-down: compatForm wrapping a signal model containing a legacy FormControl
  readonly model = signal({
    name: 'Ada Lovelace',
    legacyEmail: new FormControl('ada@example.com', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  readonly profileForm = compatForm(this.model, p => {
    required(p.name, { message: () => tr('Name erforderlich.', 'Name is required.') });
  });

  readonly fullExtractJson = computed(() => JSON.stringify(extractValue(this.profileForm), null, 2));
  readonly dirtyExtractJson = computed(() => JSON.stringify(extractValue(this.profileForm, { dirty: true }) ?? {}, null, 2));

  // Bottom-up: SignalFormControl embedded inside an existing Reactive FormGroup
  readonly legacyGroup = new FormGroup({
    name: new SignalFormControl('Grace Hopper', p => {
      required(p, { message: () => tr('Name erforderlich (SignalFormControl).', 'Name required (SignalFormControl).') });
    }),
    role: new FormControl('Architect', { nonNullable: true, validators: [Validators.required] }),
  });

  private readonly legacyEvent = toSignal(this.legacyGroup.events, { initialValue: null });

  readonly bottomUp = computed(() => {
    this.legacyEvent();
    this.legacyGroup.controls.name.fieldTree().value();
    this.legacyGroup.controls.name.fieldTree().touched();
    this.legacyGroup.controls.name.fieldTree().valid();
    return {
      valid: this.legacyGroup.valid,
      status: this.legacyGroup.status,
      nameValid: this.legacyGroup.controls.name.valid,
      nameInvalid: this.legacyGroup.controls.name.invalid,
      nameTouched: this.legacyGroup.controls.name.touched,
      json: JSON.stringify(this.legacyGroup.getRawValue(), null, 2),
    };
  });

  readonly flow = [
    {
      label: 'Signal + FormControl',
      value: () => (this.mode() === 'top-down' ? this.profileForm.legacyEmail().value() : this.legacyGroup.controls.name.sourceValue()),
      kind: 'input' as const,
    },
    {
      label: 'compat',
      caption: 'compatForm / SignalFormControl',
      value: () => (this.mode() === 'top-down' ? (this.profileForm().valid() ? 'valid' : 'invalid') : this.bottomUp().status),
      kind: 'transform' as const,
    },
    {
      label: 'extractValue()',
      value: () => (this.mode() === 'top-down' ? this.profileForm.name().value() : this.legacyGroup.controls.role.value),
      kind: 'output' as const,
    },
  ];

  resetCompat() {
    this.model().legacyEmail.reset('ada@example.com');
    this.model.update(m => ({ ...m, name: 'Ada Lovelace' }));
    this.profileForm().reset();
  }
}
