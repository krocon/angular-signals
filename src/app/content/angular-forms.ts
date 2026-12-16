import { SignalEntry } from '../core/models';
import { NG_DOCS, angularCompat } from './compat';

export const ANGULAR_FORMS_ENTRIES: SignalEntry[] = [
  {
    id: 'form',
    name: 'form',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['form', 'FormField', 'required', 'email', 'min', 'max'],
    category: 'forms',
    useCases: ['forms', 'validation', 'user-input'],
    concepts: ['writable', 'schema', 'injection-context'],
    tags: ['signal forms', 'FormField', 'FieldTree', 'FieldState', 'required', 'email', 'minDate', 'validierung'],
    summary: 'Erzeugt aus einem schreibbaren Model-Signal einen typsicheren Feldbaum (FieldTree) mit reaktiver Validierung und Zustands-Signals.',
    purpose: [
      '`form()` legt keinen separaten Formularspeicher an, sondern legt einen `FieldTree` direkt über dein bestehendes `WritableSignal`. Jede Eingabe über `[formField]` schreibt unmittelbar ins Model-Signal – und umgekehrt.',
      'Optional übergibst du als zweites Argument eine Schema-Funktion (oder ein `schema()`), in der Regeln wie `required`, `email`, `min`, `max`, `minLength` oder `minDate` an typsichere Pfade gebunden werden.',
    ],
    signatures: [
      {
        label: 'Ohne Schema',
        code: 'declare function form<TModel>(model: WritableSignal<TModel>): FieldTree<TModel>;',
      },
      {
        label: 'Mit Schema oder Optionen',
        code: 'declare function form<TModel>(model: WritableSignal<TModel>, schemaOrOptions: SchemaOrSchemaFn<TModel> | FormOptions<TModel>): FieldTree<TModel>;',
      },
      {
        label: 'Mit Schema und Optionen',
        code: 'declare function form<TModel>(model: WritableSignal<TModel>, schema: SchemaOrSchemaFn<TModel>, options: FormOptions<TModel>): FieldTree<TModel>;',
      },
    ],
    params: [
      { name: 'model', type: 'WritableSignal<TModel>', description: 'Das Quell-Signal mit den Formulardaten (Single Source of Truth).' },
      { name: 'schema', type: 'SchemaOrSchemaFn<TModel>', description: 'Schema-Funktion oder wiederverwendbares `Schema`, das Validatoren und Logik an Pfade bindet.', optional: true },
      { name: 'options', type: 'FormOptions<TModel>', description: 'Optionen wie `injector`, `name` oder `submission` (für `[formRoot]`).', optional: true },
    ],
    returns: {
      type: 'FieldTree<TModel>',
      description: 'Baum, der die Struktur des Modells spiegelt. Der Aufruf als Funktion (`f()` bzw. `f.email()`) liefert das `FieldState` mit `value`, `valid`, `invalid`, `touched`, `dirty`, `errors` und `reset()`.',
    },
    inputs: [
      { name: 'model', type: 'WritableSignal<Registration>', description: 'Schreibbares Datenmodell des Formulars.' },
      { name: '[formField]', type: 'FieldTree<T>', description: 'Bindet native Inputs (Text, E-Mail, Zahl, Datum, Checkbox) an einen Knoten im `FieldTree`.' },
    ],
    outputs: [
      { name: 'regForm().valid()', type: 'boolean', description: 'Gesamtgültigkeit des Formulars.' },
      { name: 'regForm().errorSummary()', type: 'ValidationError[]', description: 'Alle aktuellen Validierungsfehler im gesamten Teilbaum.' },
      { name: 'model()', type: 'Registration', description: 'Live aktualisiertes Model-Signal.' },
    ],
    whenUseful: [
      'Für alle neuen Formulare in Angular – volle Typsicherheit vom Modell bis ins Template ohne `FormGroup`-Boilerplate.',
      'Wenn Formulardaten direkt als Signal weiterverarbeitet werden sollen (z. B. in `computed`, `resource` oder Services).',
    ],
    onChange: 'Eine Eingabe im Control aktualisiert `controlValue()` und `value()` des Felds sowie direkt das ursprüngliche `model`-Signal. Alle Validatoren und abgeleiteten Zustände (`valid`, `invalid`, `dirty`, `errors`, `errorSummary`) werden automatisch neu berechnet.',
    pitfalls: [
      'Doppelter Aufruf im Template und Code: `f.email` ist der Knoten im `FieldTree`, erst `f.email()` liefert das `FieldState` und `f.email().errors()` das Signal mit den Fehlern.',
      '`required()` wertet `null`, `undefined`, `\'\'`, `false` (Checkbox!) und nicht-endliche Zahlen (`NaN`) als leer – aber `0` und das leere Array `[]` gelten als **nicht** leer (für Arrays `minLength()` nutzen).',
      '`minDate()`/`maxDate()` bei `<input type="date">`: Der Feldwert ist ein `Date` um Mitternacht UTC (z. B. `new Date(\'2026-06-01\')`). Ein lokales `new Date(2026, 5, 1)` verschiebt sich je nach Zeitzone und kann den Grenztag selbst ungültig machen.',
      'Keine In-place-Mutationen am `model`-Signal: Änderungen am Modell immer als neue Referenz setzen (`model.update(m => ({ ...m, name: \'Ada\' }))`) oder über `f.name().value.set(\'Ada\')`.',
      '`form()` braucht einen Injection Context (Feld-Initialisierer oder Konstruktor) oder die Option `{ injector }`.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'FormGroup & FormControl',
        text: 'Bei Reactive Forms dupliziert `FormGroup` das Datenmodell in Control-Instanzen und liefert Status über RxJS-Streams. `form()` nutzt ein einziges `WritableSignal` als Quelle und stellt alle Zustände synchron als Signals bereit.',
        code: `const regForm = new FormGroup({
  name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
});`,
      },
    ],
    related: ['signal', 'applyEach', 'applyWhen', 'validateTree', 'submit'],
    links: [NG_DOCS.formsOverview, NG_DOCS.formsModels, NG_DOCS.formsFieldState, NG_DOCS.formsValidation],
    compatibility: angularCompat('`form`, `FormField` und die Standard-Validatoren (`required`, `email`, `min`, `max`, `minDate`, …) tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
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
    required(p.name, { message: 'Bitte einen Namen angeben.' });
    required(p.email, { message: 'E-Mail ist erforderlich.' });
    email(p.email, { message: 'Bitte eine gültige E-Mail-Adresse eingeben.' });
    min(p.seats, 1, { message: 'Mindestens 1 Platz.' });
    max(p.seats, 10, { message: 'Maximal 10 Plätze.' });
    required(p.accepted, { message: 'Bitte Bedingungen bestätigen.' });
  });
}`,
      html: `<label for="reg-name">Name</label>
<input id="reg-name" type="text" [formField]="regForm.name"
       [attr.aria-invalid]="regForm.name().touched() && regForm.name().invalid() ? 'true' : 'false'">
@if (regForm.name().touched() && regForm.name().invalid()) {
  <p>{{ regForm.name().errors()[0].message }}</p>
}

<label for="reg-email">E-Mail</label>
<input id="reg-email" type="email" [formField]="regForm.email">

<label for="reg-seats">Plätze (1–10)</label>
<input id="reg-seats" type="number" [formField]="regForm.seats">

<label><input type="checkbox" [formField]="regForm.accepted"> Bedingungen akzeptieren</label>

<p>Gültig: {{ regForm().valid() }} · Geändert: {{ regForm().dirty() }}</p>`,
    },
    demo: { flow: true },
  },

  {
    id: 'applyEach',
    name: 'applyEach',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['applyEach', 'apply', 'schema', 'minLength', 'form', 'FormField'],
    category: 'forms',
    useCases: ['forms', 'validation'],
    concepts: ['schema', 'writable'],
    tags: ['verschachtelt', 'nested', 'array', 'liste', 'schema', 'apply', 'FormArray', 'dynamisch'],
    summary: 'Wendet ein Schema auf jedes Element eines Arrays oder einer Objekt-Sammlung an – zusammen mit schema() und apply() für verschachtelte Formulare.',
    purpose: [
      'Komplexe Formulare bestehen aus verschachtelten Teilobjekten (z. B. Lieferadresse) und dynamischen Listen (z. B. Bestellpositionen). Mit `schema()` definierst du wiederverwendbare Regelpakete, die pro Formular gecacht werden.',
      '`apply(path, subSchema)` bindet ein Schema an ein verschachteltes Unterobjekt; `applyEach(path, itemSchema)` bindet es automatisch an jedes aktuelle und künftige Element eines Arrays – inklusive `index()` im `ItemFieldContext`.',
    ],
    signatures: [
      {
        label: 'Für Array-Pfade',
        code: 'declare function applyEach<TValue extends ReadonlyArray<any>>(path: SchemaPath<TValue>, schema: NoInfer<SchemaOrSchemaFn<TValue[number], PathKind.Item>>): void;',
      },
      {
        label: 'Für Objekt-Sammlungen',
        code: 'declare function applyEach<TValue extends Object>(path: SchemaPath<TValue>, schema: NoInfer<SchemaOrSchemaFn<ItemType<TValue>, PathKind.Child>>): void;',
      },
      {
        label: 'Teil-Schema & wiederverwendbares Schema',
        code: `declare function apply<TValue>(path: SchemaPath<TValue>, schema: NoInfer<SchemaOrSchemaFn<TValue>>): void;
declare function schema<TValue>(fn: SchemaFn<TValue>): Schema<TValue>;`,
      },
    ],
    params: [
      { name: 'path', type: 'SchemaPath<TValue>', description: 'Zielpfad auf ein Array-Feld (bei `applyEach`) bzw. ein Teilobjekt (bei `apply`).' },
      { name: 'schema', type: 'SchemaOrSchemaFn<...>', description: 'Ein per `schema()` erzeugtes Regelpaket oder eine inline Schema-Funktion.' },
    ],
    returns: {
      type: 'void',
      description: 'Registriert die Regeln deklarativ im umgebenden Schema. Das `FieldTree` spiegelt neue und entfernte Array-Elemente automatisch.',
    },
    inputs: [
      { name: 'order.address', type: 'Address', description: 'Verschachteltes Unterobjekt, validiert via `apply(p.address, addressSchema)`.' },
      { name: 'order.items', type: 'OrderItem[]', description: 'Dynamisches Array, jedes Element validiert via `applyEach(p.items, itemSchema)`.' },
    ],
    outputs: [
      { name: 'orderForm().valid()', type: 'boolean', description: 'Aggregierte Gültigkeit über Adresse und alle Positionen.' },
      { name: 'orderForm().errorSummary()', type: 'ValidationError[]', description: 'Alle Fehler inklusive verschachtelter Teilfelder und Listen-Einträge.' },
      { name: 'total()', type: 'number', description: 'Abgeleitete Gesamtsumme per `computed()` direkt aus dem Model-Signal.' },
    ],
    whenUseful: [
      'Dynamische Listen wie Rechnungspositionen, Teilnehmer, Tags oder mehrere Adressen.',
      'Wiederverwendbare Teil-Schemas (z. B. `addressSchema` für Liefer- und Rechnungsadresse) statt kopierter Validatoren.',
    ],
    onChange: 'Wird das Array im Model-Signal durch ein neues Array ersetzt (Element hinzufügen oder entfernen), passt das `FieldTree` seine Kind-Knoten automatisch an und wendet das `applyEach`-Schema sofort auf neue Einträge an.',
    pitfalls: [
      'Arrays im Model-Signal **nie** mit `push()` oder `splice()` in-place ändern – immer eine neue Array-Referenz über `model.update(m => ({ ...m, items: [...m.items, neu] }))` setzen.',
      '`required(p.items)` schlägt bei einem leeren Array `[]` **nicht** an, weil `[]` als nicht leer gilt. Für mindestens ein Element immer `minLength(p.items, 1)` verwenden.',
      '`orderForm().errors()` liefert nur Fehler direkt am Root-Knoten. Fehler aus Unterobjekten und Array-Elementen stehen im jeweiligen Kindfeld oder gesammelt in `orderForm().errorSummary()`.',
      'Die Schema-Funktion in `schema(fn)` und `form(model, fn)` ist **nicht reaktiv** – sie läuft einmal zum Aufbau der Regeln. Bedingungen gehören in `when` oder `applyWhen`.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'FormArray & verschachtelte FormGroup',
        text: 'Bei Reactive Forms musst du für jeden neuen Eintrag manuell eine `new FormGroup(...)` mit allen Validatoren in ein `FormArray` pushen. Bei Signal Forms ergänzt du einfach ein Plain-Objekt im Model-Signal – `applyEach` erledigt den Rest.',
        code: `items.push(new FormGroup({
  title: new FormControl('', Validators.required),
  qty: new FormControl(1, Validators.min(1)),
}));`,
      },
    ],
    related: ['form', 'applyWhen', 'validateTree', 'computed'],
    links: [NG_DOCS.formsSchemas, NG_DOCS.formsModels],
    compatibility: angularCompat('`applyEach`, `apply` und `schema` tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
    code: {
      ts: `import { Component, computed, signal } from '@angular/core';
import { FormField, apply, applyEach, form, min, minLength, required, schema } from '@angular/forms/signals';

interface Address { street: string; city: string; }
interface Item { title: string; qty: number; price: number; }

const addressSchema = schema<Address>(p => {
  required(p.street, { message: 'Straße fehlt.' });
  required(p.city, { message: 'Ort fehlt.' });
});

const itemSchema = schema<Item>(p => {
  required(p.title, { message: 'Bezeichnung fehlt.' });
  min(p.qty, 1, { message: 'Menge mindestens 1.' });
});

@Component({ selector: 'app-order', imports: [FormField], templateUrl: './order.html' })
export class Order {
  readonly model = signal({
    address: { street: 'Musterweg 4', city: 'Berlin' },
    items: [{ title: 'Workshop-Ticket', qty: 2, price: 49 }],
  });

  readonly orderForm = form(this.model, p => {
    apply(p.address, addressSchema);
    minLength(p.items, 1, { message: 'Mindestens eine Position erforderlich.' });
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
  <legend>Lieferadresse</legend>
  <input [formField]="orderForm.address.street" placeholder="Straße">
  <input [formField]="orderForm.address.city" placeholder="Ort">
</fieldset>

@for (item of orderForm.items; track $index) {
  <div>
    <input [formField]="item.title" placeholder="Artikel">
    <input type="number" [formField]="item.qty">
    <button type="button" (click)="removeItem($index)">Entfernen</button>
  </div>
}
<button type="button" (click)="addItem()">+ Position</button>
<p>Summe: {{ total() }} € · Fehler: {{ orderForm().errorSummary().length }}</p>`,
    },
    demo: { flow: true },
  },

  {
    id: 'applyWhen',
    name: 'applyWhen',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['applyWhen', 'applyWhenValue', 'disabled', 'hidden', 'readonly'],
    category: 'forms',
    useCases: ['forms', 'validation'],
    concepts: ['schema', 'derived'],
    tags: ['bedingt', 'conditional', 'disabled', 'hidden', 'readonly', 'disabledReasons', 'applyWhenValue'],
    summary: 'Aktiviert Teil-Schemas nur unter einer reaktiven Bedingung – im Zusammenspiel mit disabled, hidden und readonly.',
    purpose: [
      'In dynamischen Formularen gelten Regeln oft nur in bestimmten Modi (z. B. Versandadresse nur bei Lieferung, USt-IdNr. nur für Geschäftskunden). `applyWhen()` schaltet ein komplettes Schema reaktiv an oder ab; `applyWhenValue()` verengt dabei zusätzlich den TypeScript-Typ per Type Guard.',
      'Mit `disabled()`, `hidden()` und `readonly()` steuerst du deklarativ die Verfügbarkeit einzelner Felder – inklusive menschenlesbarer Begründungen in `disabledReasons()`.',
    ],
    signatures: [
      {
        label: 'Bedingtes Schema (mit FieldContext)',
        code: 'declare function applyWhen<TValue>(path: SchemaPath<TValue>, logic: LogicFn<TValue, boolean>, schema: NoInfer<SchemaOrSchemaFn<TValue>>): void;',
      },
      {
        label: 'Bedingtes Schema mit Type Narrowing',
        code: 'declare function applyWhenValue<TValue, TNarrowed extends TValue>(path: SchemaPath<TValue>, predicate: (value: TValue) => value is TNarrowed, schema: SchemaOrSchemaFn<TNarrowed>): void;',
      },
      {
        label: 'Verfügbarkeits-Regeln (disabled / hidden / readonly)',
        code: `declare function disabled<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, config?: {
    when?: string | NoInfer<LogicFn<TValue, boolean | string, TPathKind>>;
}): void;
declare function hidden<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, config?: {
    when?: NoInfer<LogicFn<TValue, boolean, TPathKind>>;
}): void;
declare function readonly<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, config?: {
    when?: NoInfer<LogicFn<TValue, boolean, TPathKind>>;
}): void;`,
      },
    ],
    params: [
      { name: 'path', type: 'SchemaPath<TValue>', description: 'Zielpfad, für den das bedingte Schema bzw. die Regel gilt.' },
      { name: 'logic', type: 'LogicFn<TValue, boolean>', description: 'Reaktive Funktion mit `FieldContext` (`value`, `valueOf`, `stateOf`).' },
      { name: 'schema', type: 'SchemaOrSchemaFn<TValue>', description: 'Schema, das nur angewendet wird, solange `logic` `true` liefert.' },
      { name: 'config.when', type: 'LogicFn<..., boolean | string>', description: 'Bedingung für `disabled`/`hidden`/`readonly`. Bei `disabled` liefert ein nicht-leerer `string` direkt eine `DisabledReason`.' },
    ],
    returns: {
      type: 'void',
      description: 'Bindet die reaktive Logik an den Feldbaum; die Zustände stehen als `disabled()`, `disabledReasons()`, `hidden()` und `readonly()` bereit.',
    },
    inputs: [
      { name: 'delivery', type: "'pickup' | 'shipping'", description: 'Steuert `hidden` und `applyWhen` für die Lieferadresse.' },
      { name: 'business', type: 'boolean', description: 'Aktiviert oder sperrt das Feld `vatId` samt Begründung.' },
      { name: 'locked', type: 'boolean', description: 'Schaltet die Bestellnummer auf `readonly`.' },
    ],
    outputs: [
      { name: 'checkoutForm().valid()', type: 'boolean', description: 'Versteckte, deaktivierte und `readonly`-Felder blockieren das Formular nicht.' },
      { name: 'vatId().disabledReasons()', type: 'DisabledReason[]', description: 'Erklärt im UI, warum das Feld gesperrt ist.' },
    ],
    whenUseful: [
      'Formulare mit Modus-Umschaltung (Privat vs. Firma, Abholung vs. Versand, Wizard-Schritte).',
      'Discriminated Unions im Modell mit `applyWhenValue` typsicher validieren.',
    ],
    onChange: 'Ändert sich ein in `logic` oder `when` gelesenes Feld (via `valueOf`), werden betroffene Teil-Schemas sowie `disabled`, `hidden` und `readonly` sofort neu ausgewertet – inklusive Neuberechnung der Eltern-Validität.',
    pitfalls: [
      '`hidden()` blendet das DOM-Element **nicht** automatisch aus: Im Template muss explizit `@if (!myForm.address().hidden())` stehen.',
      'Deaktivierte, versteckte **und `readonly`**-Felder tragen laut Typings **nicht** zu `valid()`, `touched()` und `dirty()` des Elternfelds bei – auch ein ungültiges verstecktes Feld blockiert das Absenden nicht.',
      'Die Kurzform ohne Objekt (`disabled(p.x, fn)`, `hidden(p.x, fn)`, `readonly(p.x, fn)`) ist in Angular 22.3 `@deprecated` – immer `{ when: ... }` verwenden.',
      'Bei `disabled({ when })` zählt ein leerer String `\'\'` als `false` (aktiv); nur ein nicht-leerer String sperrt das Feld und erzeugt eine `DisabledReason`.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'control.disable() + setValidators() in valueChanges',
        text: 'In Reactive Forms erfordert bedingte Logik meist imperativen `valueChanges`-Code mit `enable()`/`disable()`, `setValidators()` und `updateValueAndValidity({ emitEvent: false })`. Signal Forms drückt Abhängigkeiten rein deklarativ aus.',
        code: `deliveryCtrl.valueChanges.subscribe(mode => {
  mode === 'shipping' ? addressGroup.enable() : addressGroup.disable();
});`,
      },
    ],
    related: ['form', 'applyEach', 'validateTree', 'computed'],
    links: [NG_DOCS.formsLogic, NG_DOCS.formsSchemas, NG_DOCS.formsFieldState],
    compatibility: angularCompat('`applyWhen`, `applyWhenValue`, `disabled`, `hidden` und `readonly` tragen in den Typings den Tag `@publicApi 22.0`; die Direkt-Funktions-Overloads von `disabled`/`hidden`/`readonly` sind `@deprecated`.', '@angular/forms/signals'),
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
      required(addr.street, { message: 'Lieferstraße erforderlich.' });
      required(addr.city, { message: 'Ort erforderlich.' });
    });

    disabled(p.vatId, {
      when: ({ valueOf }) => (valueOf(p.business) ? false : 'Nur für Geschäftskunden aktiv'),
    });
    required(p.vatId, { when: ({ valueOf }) => valueOf(p.business), message: 'USt-IdNr. fehlt.' });
    pattern(p.vatId, /^DE\\d{9}$/, { message: 'Format: DE + 9 Ziffern.' });

    readonly(p.orderRef, { when: ({ valueOf }) => valueOf(p.locked) });
  });
}`,
      html: `<label><input type="radio" [formField]="checkoutForm.delivery" value="pickup"> Abholung</label>
<label><input type="radio" [formField]="checkoutForm.delivery" value="shipping"> Versand</label>

@if (!checkoutForm.address().hidden()) {
  <input [formField]="checkoutForm.address.street" placeholder="Straße">
  <input [formField]="checkoutForm.address.city" placeholder="Ort">
}

<label><input type="checkbox" [formField]="checkoutForm.business"> Geschäftskunde</label>
<input [formField]="checkoutForm.vatId" placeholder="DE123456789">
@for (r of checkoutForm.vatId().disabledReasons(); track r.message) {
  <small>{{ r.message }}</small>
}

<input [formField]="checkoutForm.orderRef">`,
    },
    demo: { flow: true },
  },

  {
    id: 'validateTree',
    name: 'validateTree',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['validateTree', 'validate', 'validateStandardSchema'],
    category: 'forms',
    useCases: ['forms', 'validation'],
    concepts: ['schema', 'derived'],
    tags: ['cross-field', 'custom validator', 'validate', 'fieldTreeOf', 'valueOf', 'zod', 'standard schema'],
    summary: 'Validiert Beziehungen zwischen mehreren Feldern und weist Fehler gezielt einzelnen Kindfeldern im FieldTree zu.',
    purpose: [
      'Für eigene Regeln auf einem einzelnen Feld genügt `validate(path, ctx => ...)`. Sobald jedoch mehrere Felder verglichen werden – etwa Passwort + Bestätigung oder Startdatum ≤ Enddatum – kommt `validateTree()` ins Spiel.',
      'Der entscheidende Unterschied: Fehler aus `validateTree()` dürfen eine `fieldTree`-Eigenschaft (`fieldTreeOf(p.confirm)`) angeben. Der Fehler erscheint dann exakt am betroffenen Kindfeld statt pauschal am Gesamtformular. Für externe Schema-Bibliotheken wie Zod oder Valibot steht zudem `validateStandardSchema()` bereit.',
    ],
    signatures: [
      {
        label: 'Teilbaum- & Cross-Field-Validierung',
        code: 'declare function validateTree<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, logic: NoInfer<TreeValidator<TValue, TPathKind>>): void;',
      },
      {
        label: 'Einzelfeld-Validator',
        code: 'declare function validate<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, logic: NoInfer<FieldValidator<TValue, TPathKind>>): void;',
      },
      {
        label: 'Externe Schemas (Standard Schema V1, z. B. Zod)',
        code: 'declare function validateStandardSchema<TSchema, TModel extends IgnoreUnknownProperties<TSchema>>(path: SchemaPath<TModel> & SchemaPathTree<TModel>, schema: StandardSchemaV1<TSchema> | LogicFn<TModel, StandardSchemaV1<unknown> | undefined>): void;',
      },
    ],
    params: [
      { name: 'path', type: 'SchemaPath<TValue>', description: 'Pfad des übergeordneten Knotens (oft der Formular-Root `p`), der alle beteiligten Felder enthält.' },
      { name: 'logic', type: 'TreeValidator<TValue>', description: 'Reaktive Funktion mit `{ value, valueOf, stateOf, fieldTreeOf }`; gibt `undefined` oder einen/mehrere `ValidationError` zurück.' },
    ],
    returns: {
      type: 'void',
      description: 'Registriert den Validator. Gezielte Fehler landen in `targetField().errors()` und `root().errorSummary()`.',
    },
    inputs: [
      { name: 'password / confirm', type: 'string', description: 'Passwort-Eingabe und Wiederholung.' },
      { name: 'startDate / endDate', type: 'string', description: 'Datumsbereich (ISO `YYYY-MM-DD`).' },
    ],
    outputs: [
      { name: 'confirm().errors()', type: 'ValidationError[]', description: 'Gezielter Cross-Field-Fehler direkt am Bestätigungsfeld.' },
      { name: 'endDate().errors()', type: 'ValidationError[]', description: 'Gezielter Datumsfehler direkt am Enddatum.' },
      { name: 'accountForm().errors()', type: 'ValidationError[]', description: 'Bleibt leer, solange alle Fehler gezielt auf Kindfelder zeigen.' },
    ],
    whenUseful: [
      'Passwort-Bestätigung, Datums- und Zahlenbereiche (`min ≤ max`) oder kombinierte Geschäftsregeln.',
      'Wenn Fehler aus einer Gruppenprüfung genau unter dem korrekturbedürftigen Eingabefeld angezeigt werden sollen.',
    ],
    onChange: 'Sobald sich eines der über `value()` oder `valueOf()` gelesenen Felder ändert, läuft der Validator automatisch neu und aktualisiert die `errors()` des Ziel-Felds ohne manuelles `updateValueAndValidity()`.',
    pitfalls: [
      'Ein Fehler mit `fieldTree: fieldTreeOf(p.confirm)` taucht in `confirm().errors()` und `form().errorSummary()` auf – **nicht** in `form().errors()`. Wer am Root nur `errors()` prüft, übersieht gezielte Kindfehler.',
      '`validate()` (ohne `Tree`) erlaubt kein `fieldTree`-Ziel; Fehler landen immer an dem Pfad, auf dem `validate()` registriert wurde.',
      'Wie bei `computed()` werden nur Pfade verfolgt, die bei der letzten Ausführung tatsächlich per `valueOf()` gelesen wurden (Vorsicht bei frühem `return` vor dem zweiten `valueOf()`).',
      'Für Zod, Valibot oder ArkType muss kein manueller `validateTree`-Adapter geschrieben werden – `validateStandardSchema(p, zodSchema)` mappt Pfad-Issues direkt auf die passenden Kindfelder.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'Group ValidatorFn',
        text: 'Ein Gruppen-Validator in Reactive Forms hängt Fehler an die `FormGroup`, nicht ans einzelne `FormControl`. Für Fehler direkt am Feld muss man sie manuell mit `setErrors()` kopieren – und beim Korrigieren auch wieder sauber löschen.',
        code: `const matchValidator: ValidatorFn = group => {
  const pw = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return pw === confirm ? null : { mismatch: true };
};`,
      },
    ],
    related: ['form', 'applyWhen', 'validateAsync', 'submit'],
    links: [NG_DOCS.formsCrossField, NG_DOCS.formsValidation],
    compatibility: angularCompat('`validateTree`, `validate` und `validateStandardSchema` tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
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
    required(p.password, { message: 'Passwort erforderlich.' });
    validate(p.password, ({ value }) => {
      const v = value();
      if (v && (v.length < 8 || !/\\d/.test(v))) {
        return { kind: 'weak', message: 'Mindestens 8 Zeichen und 1 Ziffer.' };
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
          message: 'Passwörter stimmen nicht überein.',
        });
      }
      const start = valueOf(p.startDate);
      const end = valueOf(p.endDate);
      if (start && end && end < start) {
        errors.push({
          fieldTree: fieldTreeOf(p.endDate),
          kind: 'dateOrder',
          message: 'Enddatum muss nach dem Startdatum liegen.',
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
    demo: { flow: true },
  },

  {
    id: 'validateAsync',
    name: 'validateAsync',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['validateAsync', 'validateHttp', 'form', 'FormField'],
    category: 'forms',
    useCases: ['forms', 'validation', 'async-data'],
    concepts: ['async', 'schema', 'injection-context'],
    tags: ['async', 'resource', 'pending', 'validateHttp', 'debounce', 'server', 'verfügbarkeit'],
    summary: 'Bindet asynchrone Validierung auf Basis einer resource() an ein Feld – inklusive pending(), eingebautem debounce und Fehlerbehandlung.',
    purpose: [
      '`validateAsync()` verbindet Signal Forms direkt mit Angulars `resource()`-Mechanismus: `params` leitet die Abfrageparameter aus dem `FieldContext` ab, `factory` erzeugt die Resource (mit automatischem Abbruch per `AbortSignal`), und `onSuccess` / `onError` übersetzen das Ergebnis in `ValidationError`s.',
      'Für reine HTTP-GET-Prüfungen existiert zusätzlich die Kurzform `validateHttp()`, die intern eine `httpResource` erzeugt.',
    ],
    signatures: [
      {
        label: 'Resource-basierte Async-Validierung',
        code: 'declare function validateAsync<TValue, TParams, TResult, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, opts: AsyncValidatorOptions<TValue, TParams, TResult, TPathKind>): void;',
      },
      {
        label: 'HTTP-Kurzform (via httpResource)',
        code: 'declare function validateHttp<TValue, TResult = unknown, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, opts: HttpValidatorOptions<TValue, TResult, TPathKind>): void;',
      },
    ],
    params: [
      { name: 'path', type: 'SchemaPath<TValue>', description: 'Pfad des zu prüfenden Felds.' },
      { name: 'opts.params', type: '(ctx) => TParams', description: 'Berechnet die Parameter für die Resource aus dem `FieldContext`.' },
      { name: 'opts.factory', type: '(params: Signal<TParams | undefined>) => Resource<TResult | undefined>', description: 'Erzeugt die Resource; erhält `undefined`, wenn keine Prüfung nötig ist.' },
      { name: 'opts.debounce', type: 'DebounceTimer', description: 'Wartezeit in Millisekunden (oder Funktion) vor dem Auslösen der Prüfung.', optional: true },
      { name: 'opts.onSuccess', type: '(result, ctx) => TreeValidationResult', description: 'Bildet das erfolgreiche Ergebnis auf Fehler (oder `undefined`) ab.' },
      { name: 'opts.onError', type: '(error, ctx) => TreeValidationResult', description: 'Pflicht-Handler für Netzwerk- oder HTTP-Fehler der Resource.' },
      { name: 'opts.when', type: 'LogicFn<TValue, boolean>', description: 'Optionale Bedingung, wann überhaupt asynchron geprüft wird.', optional: true },
    ],
    returns: {
      type: 'void',
      description: 'Steuert `pending()`, `valid()`, `invalid()` und `errors()` des Felds. Mit `field().reloadValidation()` lässt sich die Prüfung manuell erneut anstoßen.',
    },
    inputs: [
      { name: 'username', type: 'string', description: 'Gewünschter Benutzername (belegt: `admin`, `angular`, `signals`, `ada`).' },
      { name: 'simulateError', type: 'boolean', description: 'Simuliert einen Netzwerkfehler, um `onError` live zu beobachten.' },
    ],
    outputs: [
      { name: 'username().pending()', type: 'boolean', description: '`true`, solange der asynchrone Check läuft.' },
      { name: 'username().valid() / invalid()', type: 'boolean', description: 'Während `pending()` sind beide `false`!' },
      { name: 'requests()', type: 'number', description: 'Zählt tatsächliche Prüfaufrufe (beweist: kein Aufruf bei Sync-Fehlern).' },
    ],
    whenUseful: [
      'Verfügbarkeitsprüfungen gegen das Backend (Benutzername, Domain, Gutscheincode, E-Mail-Duplikat).',
      'Jede Server-Validierung, die Abbruch veralteter Anfragen, Debouncing und Ladezustand braucht.',
    ],
    onChange: 'Erst wenn alle synchronen Validatoren bestehen, wartet Angular die `debounce`-Zeit ab, setzt `pending()` auf `true` und ruft die Resource-`loader`-Funktion auf. Kommt vorher eine neue Eingabe, wird der laufende Request über `abortSignal` abgebrochen.',
    pitfalls: [
      '**Sync vor Async:** `validateAsync` und `validateHttp` laufen **erst, wenn alle synchronen Validatoren grün sind**. Solange z. B. `minLength(p.username, 3)` fehlschlägt, wird kein einziger Request abgesetzt.',
      '**`valid()` ist nicht `!invalid()`:** Während `pending()` auf `true` steht, ist `valid()` bereits `false`, aber `invalid()` ebenfalls `false` (es liegt noch kein Fehler vor). UI-Indikatoren müssen alle drei Zustände sauber trennen.',
      '`params` in `factory(params)` wird `undefined`, sobald keine Prüfung laufen soll (Sync-Fehler oder `when: false`). Die Resource darf bei `undefined` nicht laden – `resource({ params, loader })` erfüllt das automatisch.',
      '`onError` ist Pflicht: Scheitert der Request (Timeout, 500er), landet der Fehler kontrolliert als `ValidationError` am Feld statt still zu verschwinden.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'AsyncValidatorFn + RxJS',
        text: 'In Reactive Forms erfordert ein entprellter Async-Validator meist manuelles `timer(400).pipe(switchMap(...), catchError(...))` plus `statusChanges`. `validateAsync` integriert `resource()`, `AbortSignal`, `debounce` und `onError` direkt im Schema.',
        code: `const checkUser: AsyncValidatorFn = ctrl =>
  timer(400).pipe(
    switchMap(() => api.exists(ctrl.value)),
    map(taken => (taken ? { taken: true } : null)),
    catchError(() => of({ network: true })),
  );`,
      },
    ],
    related: ['resource', 'form', 'debounce', 'submit'],
    links: [NG_DOCS.formsAsync, NG_DOCS.formsValidation, NG_DOCS.resource],
    compatibility: angularCompat('`validateAsync` und `validateHttp` tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
    code: {
      ts: `import { Component, resource, signal } from '@angular/core';
import { FormField, form, minLength, required, validateAsync } from '@angular/forms/signals';

@Component({ selector: 'app-username-check', imports: [FormField], templateUrl: './username-check.html' })
export class UsernameCheck {
  readonly model = signal({ username: '' });

  readonly userForm = form(this.model, p => {
    required(p.username, { message: 'Benutzername erforderlich.' });
    minLength(p.username, 3, { message: 'Mindestens 3 Zeichen (erst danach läuft der Async-Check).' });

    validateAsync(p.username, {
      params: ({ value }) => value().trim().toLowerCase(),
      debounce: 400,
      factory: params =>
        resource({
          params,
          loader: async ({ params: name, abortSignal }) => checkAvailability(name, abortSignal),
        }),
      onSuccess: taken => (taken ? { kind: 'taken', message: 'Benutzername bereits vergeben.' } : undefined),
      onError: () => ({ kind: 'network', message: 'Prüfung fehlgeschlagen – bitte erneut versuchen.' }),
    });
  });
}`,
      html: `<label for="u-name">Benutzername</label>
<input id="u-name" [formField]="userForm.username" autocomplete="username" autocorrect="off" autocapitalize="none">

@if (userForm.username().pending()) {
  <p role="status">Verfügbarkeit wird geprüft …</p>
} @else if (userForm.username().touched() && userForm.username().invalid()) {
  <p>{{ userForm.username().errors()[0].message }}</p>
} @else if (userForm.username().touched() && userForm.username().valid()) {
  <p>Verfügbar!</p>
}`,
    },
    demo: { flow: true },
  },

  {
    id: 'debounce',
    name: 'debounce',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['debounce', 'form', 'FormField'],
    category: 'forms',
    useCases: ['forms', 'rate-limiting', 'user-input'],
    concepts: ['time', 'schema'],
    tags: ['debounce', 'blur', 'controlValue', 'verzögern', 'timing', 'updateOn', 'zeitstrahl'],
    summary: 'Verzögert die Übernahme von UI-Eingaben ins Formularmodell um eine Wartezeit in Millisekunden, bis zum blur oder über einen eigenen Debouncer.',
    purpose: [
      '`debounce()` entkoppelt das unmittelbare Tippgefühl im Eingabefeld (`controlValue()`) vom Schreiben ins Datenmodell (`value()` bzw. `model()`). Das Control bleibt flüssig bedienbar, während nachgelagerte Berechnungen, Validatoren oder Suchen erst nach einer Ruhepause bzw. beim Verlassen des Felds laufen.',
      'Als Konfiguration akzeptiert `debounce()` eine Dauer in Millisekunden, das Schlüsselwort `\'blur\'` oder eine eigene `Debouncer`-Funktion mit `AbortSignal`.',
    ],
    signatures: [
      {
        code: "declare function debounce<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, config: number | 'blur' | Debouncer<TValue, TPathKind>): void;",
      },
    ],
    params: [
      { name: 'path', type: 'SchemaPath<TValue>', description: 'Zielpfad des Felds (oder Teilbaums), dessen UI-Updates verzögert werden.' },
      { name: 'config', type: "number | 'blur' | Debouncer", description: 'Wartezeit in ms, `\'blur\'` zum Übernehmen beim Fokusverlust oder eine benutzerdefinierte `Debouncer`-Funktion `(ctx, abortSignal) => Promise<void> | void`.' },
    ],
    returns: {
      type: 'void',
      description: 'Schreibt UI-Änderungen sofort in `controlValue()`, übernimmt sie aber verzögert in `value()` und das Model-Signal.',
    },
    inputs: [
      { name: 'controlValue()', type: 'string', description: 'Ungepufferter aktueller Text im Eingabefeld (sofort pro Tastendruck).' },
      { name: 'mode / delay', type: "'ms' | 'blur' / number", description: 'Steuert die Wartezeit oder Übernahme erst bei `blur`.' },
    ],
    outputs: [
      { name: 'value() / model()', type: 'string', description: 'Verzögert übernommener Modellwert – sichtbar auf der unteren Spur im Zeitstrahl.' },
    ],
    whenUseful: [
      'Such- und Filterfelder, bei denen abgeleitete `computed()`/`resource()`-Abfragen nicht bei jedem einzelnen Tastenanschlag laufen sollen.',
      'Validierung erst beim Verlassen eines Felds via `debounce(p.email, \'blur\')` (entspricht `updateOn: \'blur\'`).',
    ],
    onChange: 'Jeder Tastendruck aktualisiert sofort `controlValue()` und bricht einen laufenden Debounce-Timer per `AbortSignal` ab. Erst nach Ablauf der Ruhezeit – oder sofort beim `blur` / `markAsTouched()` – wird `value()` (und damit `model()`) aktualisiert.',
    pitfalls: [
      '`debounce()` greift nur für Eingaben über das UI-Control (`controlValue()`). Ein direktes `model.set(...)` oder `field().value.set(...)` im Code aktualisiert das Modell immer sofort.',
      'Bei `debounce(path, ms)` übernimmt ein `blur` (Fokusverlust) den gepufferten Wert **sofort**, ohne das Ende der Millisekunden-Frist abzuwarten – gut für Submit-Klicks direkt nach dem Tippen.',
      'In Custom Controls (`FormValueControl`) funktioniert `debounce(\'blur\')` nur, wenn die Komponente beim `blur`-Event das `touch`-Output emittiert.',
      'Nicht mit `validateAsync({ debounce })` verwechseln: `debounce()` verzögert das gesamte *Modell-Update*, `validateAsync.debounce` nur den *Async-Validator*.',
    ],
    comparison: [
      {
        kind: 'angular',
        title: 'debounceSignal (@ddtmm/angular-signal-generators)',
        text: '`debounceSignal` verzögert ein beliebiges allgemeines Signal. `debounce()` aus `@angular/forms/signals` wirkt direkt zwischen UI-Control (`controlValue`) und Formularmodell (`value`), kennt `\'blur\'` und flusht beim Verlassen des Felds automatisch.',
      },
      {
        kind: 'reactive-forms',
        title: "updateOn: 'blur' / valueChanges + debounceTime",
        text: 'Reactive Forms kannte nur `updateOn: \'blur\'` nativ; Zeit-Debouncing erforderte ein zusätzliches `valueChanges.pipe(debounceTime(ms))`, während `control.value` schon unverzögert geändert war.',
        code: "const email = new FormControl('', { updateOn: 'blur' });",
      },
    ],
    related: ['debounceSignal', 'form', 'validateAsync', 'transformedValue'],
    links: [NG_DOCS.formsLogic, NG_DOCS.formsFieldState],
    compatibility: angularCompat('`debounce` trägt in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, debounce, form } from '@angular/forms/signals';

@Component({ selector: 'app-debounced-search', imports: [FormField], templateUrl: './search.html' })
export class DebouncedSearch {
  readonly model = signal({ query: '', note: '' });

  readonly searchForm = form(this.model, p => {
    debounce(p.query, 500);     // 500 ms Ruhezeit (oder sofort bei blur)
    debounce(p.note, 'blur');   // erst beim Verlassen des Felds übernehmen
  });
}`,
      html: `<label for="q">Suche (500 ms)</label>
<input id="q" type="text" [formField]="searchForm.query">
<p>UI sofort: {{ searchForm.query().controlValue() }} · Modell: {{ model().query }}</p>

<label for="note">Notiz (erst bei blur)</label>
<input id="note" type="text" [formField]="searchForm.note">
<p>Modell: {{ model().note }}</p>`,
    },
    demo: { flow: true, marble: true, urlParams: ['delay'] },
  },

  {
    id: 'submit',
    name: 'submit',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['submit', 'FormRoot', 'form', 'FormField'],
    category: 'forms',
    useCases: ['forms', 'validation', 'async-data'],
    concepts: ['async', 'schema'],
    tags: ['FormRoot', 'submitting', 'server-fehler', 'onInvalid', 'focusBoundControl', 'absenden'],
    summary: 'Führt das Absenden eines Formulars kontrolliert aus, verfolgt submitting(), sperrt Doppel-Submits und mappt Server-Fehler direkt auf Felder.',
    purpose: [
      '`submit()` markiert beim Auslösen alle Felder als `touched`, prüft die Validierung und führt bei gültigem Formular die asynchrone `action` aus – während `submitting()` automatisch `true` ist.',
      'In Kombination mit der Direktive `[formRoot]` auf `<form>` werden `novalidate` und `event.preventDefault()` automatisch gesetzt. Gibt `action` Server-Fehler mit `fieldTree` zurück, erscheinen diese direkt als `errors()` am jeweiligen Feld; schlägt die Client-Validierung fehl, erlaubt `onInvalid` gezieltes Fokus-Management per `focusBoundControl()`.',
    ],
    signatures: [
      {
        label: 'Mit Submit-Optionen (action, onInvalid, ignoreValidators)',
        code: 'declare function submit<TModel>(form: FieldTree<TModel>, options?: NoInfer<FormSubmitOptions<unknown, TModel>>): Promise<boolean>;',
      },
      {
        label: 'Kurzform mit action-Funktion',
        code: "declare function submit<TModel>(form: FieldTree<TModel>, action: NoInfer<FormSubmitOptions<unknown, TModel>['action']>): Promise<boolean>;",
      },
      {
        label: 'Direktive für <form [formRoot]>',
        code: `declare class FormRoot<T> {
    readonly fieldTree: i0.InputSignal<FieldTree<T>>;
}`,
      },
    ],
    params: [
      { name: 'form', type: 'FieldTree<TModel>', description: 'Der abzusendende Feldbaum (Root oder Teilformular).' },
      { name: 'options.action', type: '(field, detail) => Promise<TreeValidationResult>', description: 'Asynchrone Speicher-Logik. Gibt `undefined` bei Erfolg oder gezielte Server-Fehler `{ fieldTree, kind, message }` zurück.' },
      { name: 'options.onInvalid', type: '(field, detail) => void', description: 'Wird aufgerufen, wenn der Submit wegen Validierungsfehlern blockiert wird (ideal für `focusBoundControl()`).', optional: true },
      { name: 'options.ignoreValidators', type: "'pending' | 'none' | 'all'", description: 'Steuert Umgang mit laufenden/ungültigen Validatoren (Standard: `\'pending\'`).', optional: true },
    ],
    returns: {
      type: 'Promise<boolean>',
      description: '`true`, wenn die `action` ohne Fehler abgeschlossen wurde; sonst `false` (ungültig, Server-Fehler oder bereits laufender Submit).',
    },
    inputs: [
      { name: 'bookingForm', type: 'FieldTree<Booking>', description: 'Formular gebunden an `<form [formRoot]="bookingForm">`.' },
      { name: 'coupon', type: 'string', description: 'Gutscheincode (z. B. `EXPIRED` löst einen gezielten Server-Fehler aus).' },
    ],
    outputs: [
      { name: 'bookingForm().submitting()', type: 'boolean', description: '`true` während die `action` läuft (sperrt Button gegen Doppel-Klick).' },
      { name: 'coupon().errors()', type: 'ValidationError[]', description: 'Enthält den vom Server zurückgemeldeten Fehler direkt am Gutschein-Feld.' },
    ],
    whenUseful: [
      'Jeder Formular-Absendevorgang gegen ein Backend mit Ladezustand und feldgenauen Server-Fehlern.',
      'Barrierefreie Fehlerbehandlung: Submit-Button klickbar lassen und bei Fehlern Fokus via `focusBoundControl()` ins erste ungültige Feld bewegen.',
    ],
    onChange: 'Beim Absenden werden alle Felder als `touched` markiert. Ist das Formular ungültig, feuert `onInvalid`. Ist es gültig, setzt Angular `submitting()` auf `true`, ruft `action` auf, hängt zurückgegebene Fehler an ihre Ziel-`fieldTree`s und setzt `submitting()` wieder auf `false`.',
    pitfalls: [
      'Ohne `[formRoot]` greift die native Browser-Validierung und ein klassischer Submit lädt die Seite neu. Mit `[formRoot]` übernimmt Angular `novalidate`, `preventDefault()` und `submit()`.',
      'Parallele Submits sind ausgeschlossen: Ist `submitting()` bereits `true`, liefert ein erneuter `submit()`-Aufruf sofort `false`, ohne `action` ein zweites Mal auszuführen.',
      'Standardmäßig gilt `ignoreValidators: \'pending\'` – laufende Async-Validatoren blockieren das Absenden also **nicht**. Für striktes Warten explizit `ignoreValidators: \'none\'` setzen.',
      'Submit-Button nicht allein wegen `invalid()` deaktivieren (sonst finden Tastatur- und Screenreader-Nutzer nie die fehlenden Felder) – besser nur während `submitting()` sperren und in `onInvalid` das erste Fehlerfeld fokussieren.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: '(ngSubmit) + eigenes submitting-Flag',
        text: 'In Reactive Forms braucht jeder Submit eigenes Boilerplate: `markAllAsTouched()`, `if (form.invalid) return`, manuelles `isSubmitting`-Flag und `control.setErrors({ server: ... })`. `submit()` + `FormRoot` bündeln diesen gesamten Ablauf.',
        code: `async onSubmit() {
  this.form.markAllAsTouched();
  if (this.form.invalid || this.saving()) return;
  this.saving.set(true);
  // ...
}`,
      },
    ],
    related: ['form', 'validateTree', 'validateAsync', 'transformedValue'],
    links: [NG_DOCS.formsSubmission, NG_DOCS.formsFieldState],
    compatibility: angularCompat('`submit`, `FormRoot` und `FormSubmitOptions` tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';

@Component({ selector: 'app-booking', imports: [FormField, FormRoot], templateUrl: './booking.html' })
export class Booking {
  readonly model = signal({ email: '', coupon: 'EXPIRED' });

  readonly bookingForm = form(
    this.model,
    p => {
      required(p.email, { message: 'Bitte E-Mail angeben.' });
      email(p.email, { message: 'Ungültige E-Mail-Adresse.' });
    },
    {
      submission: {
        action: async f => {
          const res = await saveBooking(f().value());
          if (res.couponExpired) {
            return [{ fieldTree: f.coupon, kind: 'server', message: 'Gutschein ist abgelaufen.' }];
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
  <label for="b-email">E-Mail</label>
  <input id="b-email" type="email" [formField]="bookingForm.email">

  <label for="b-coupon">Gutscheincode (optional)</label>
  <input id="b-coupon" type="text" [formField]="bookingForm.coupon">
  @for (err of bookingForm.coupon().errors(); track err.kind) {
    <p>{{ err.message }}</p>
  }

  <button type="submit" [disabled]="bookingForm().submitting()">
    {{ bookingForm().submitting() ? 'Wird gesendet …' : 'Buchung absenden' }}
  </button>
</form>`,
    },
    demo: { flow: true },
  },

  {
    id: 'transformedValue',
    name: 'transformedValue',
    source: 'angular',
    importPath: '@angular/forms/signals',
    importSymbols: ['transformedValue', 'FormValueControl', 'FormField'],
    category: 'forms',
    useCases: ['forms', 'validation', 'user-input'],
    concepts: ['transformed', 'writable', 'schema'],
    tags: ['custom control', 'FormValueControl', 'FormCheckboxControl', 'parse', 'format', 'parseErrors', 'CVA'],
    summary: 'Synchronisiert einen Roh-Eingabewert im Custom Control über parse/format mit dem model()-Signal eines FormValueControl – inklusive automatischer Parse-Fehler.',
    purpose: [
      'Eigene Formular-Komponenten brauchen in Signal Forms keinen `ControlValueAccessor` und kein `NG_VALUE_ACCESSOR` mehr: Eine Komponente implementiert einfach `FormValueControl<T>` mit `readonly value = model.required<T>()` (bzw. `FormCheckboxControl` mit `checked`) und lässt sich direkt per `[formField]` binden.',
      'Repräsentiert das UI einen anderen Typ als das Modell (z. B. lokalisierter Text `"12,50"` im `<input>`, aber `number | null` im Modell), wandelt `transformedValue()` in beide Richtungen um und meldet Parse-Fehler automatisch an das umgebende Signal-Forms-Feld.',
    ],
    signatures: [
      {
        label: 'Rohwert-Transformation mit Parse-Fehlern',
        code: 'declare function transformedValue<TValue, TRaw>(value: ModelSignal<TValue>, options: TransformedValueOptions<TValue, TRaw>): TransformedValueSignal<TRaw>;',
      },
      {
        label: 'Custom-Control-Vertrag (FormValueControl)',
        code: `interface FormValueControl<TValue> extends FormUiControl<TValue> {
    readonly value: ModelSignal<TValue>;
    readonly checked?: undefined;
}`,
      },
    ],
    params: [
      { name: 'value', type: 'ModelSignal<TValue>', description: 'Das `model()`-Signal des Custom Controls, das mit dem `FieldTree` synchronisiert ist.' },
      { name: 'options.parse', type: '(rawValue: TRaw) => ParseResult<TValue>', description: 'Wandelt den UI-Wert um. Liefert `{ value }`, `{ error }` oder beides; fehlt `value`, bleibt das Modell unverändert.' },
      { name: 'options.format', type: '(value: TValue) => TRaw', description: 'Formatiert den Modellwert für die Anzeige im UI-Control.' },
    ],
    returns: {
      type: 'TransformedValueSignal<TRaw>',
      description: 'Schreibbares Signal für den Rohwert im Control-Template plus `parseErrors()` (werden im Feld-Kontext zusätzlich automatisch ans Feld gemeldet).',
    },
    inputs: [
      { name: 'raw (Texteingabe)', type: 'string', description: 'Benutzereingabe im Custom Control (z. B. `"19,90"` oder ungültiges `"abc"`).' },
      { name: 'disabled / required', type: 'InputSignal<boolean>', description: 'Werden von `[formField]` automatisch an das `FormValueControl` gebunden.' },
    ],
    outputs: [
      { name: 'model().amount', type: 'number | null', description: 'Geparste Zahl im Formularmodell (bleibt bei Parse-Fehler unverändert).' },
      { name: 'invoiceForm.amount().errors()', type: 'ValidationError[]', description: 'Enthält automatisch sowohl Schema-Validatoren (`min`) als auch `parseErrors` aus dem Custom Control.' },
    ],
    whenUseful: [
      'Eigene Währungs-, Datums-, Prozent-, Tag- oder Maß-Eingaben mit lokalisiertem Format (`12,50 €` ↔ `12.5`).',
      'Jede wiederverwendbare Design-System-Komponente ohne `ControlValueAccessor`-Boilerplate.',
    ],
    onChange: 'Tippt der Nutzer im Custom Control, aktualisiert `raw.set(...)` den Rohwert und ruft `parse` auf. Liefert `parse` ein `value`, wird `this.value` (und das Formularmodell) aktualisiert; liefert es `error`, erscheinen die Fehler sofort in `parseErrors()` und in `field().errors()`. Umgekehrt formatiert eine Modell-Änderung den Rohwert über `format`.',
    pitfalls: [
      'Ein `FormValueControl` definiert `value = model.required<T>()` und darf **kein** `checked` haben; ein `FormCheckboxControl` definiert umgekehrt `checked = model.required<boolean>()` ohne `value`.',
      'Das optionale `readonly touch = output<void>()` muss beim `blur`-Event emittiert werden (nicht bei `focus`), sonst bleibt `touched()` dauerhaft `false` und `debounce(\'blur\')` funktioniert nicht.',
      'Gibt `parse()` nur `{ error }` ohne `value` zurück, bleibt das Model-Signal auf dem letzten gültigen Wert stehen – das Feld gilt durch den gemeldeten Parse-Fehler dennoch als `invalid()`.',
      'Implementiere `focus(options?: FocusOptions)` im Custom Control, damit `focusBoundControl()` das innere `<input>` statt des äußeren Host-Elements fokussiert.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'ControlValueAccessor + NG_VALUE_ACCESSOR',
        text: 'Für ein Custom Control brauchten Reactive Forms `NG_VALUE_ACCESSOR` mit `forwardRef`, vier Interface-Methoden (`writeValue`, `registerOnChange`, `registerOnTouched`, `setDisabledState`) und für Parse-Fehler oft noch `NG_VALIDATORS`. `FormValueControl` reduziert das auf `model()` + optionale Inputs.',
        code: `@Component({
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => EuroInput),
    multi: true,
  }],
})
export class EuroInput implements ControlValueAccessor { /* 4 Methoden … */ }`,
      },
    ],
    related: ['form', 'debounce', 'mapSignal', 'submit'],
    links: [NG_DOCS.formsCustomControls, NG_DOCS.formsFieldState],
    compatibility: angularCompat('`transformedValue`, `FormValueControl`, `FormCheckboxControl` und `FormUiControl` tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals'),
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
        : { error: { kind: 'parse', message: \`"\${text}" ist kein gültiger Betrag.\` } };
    },
    format: num => (num === null ? '' : num.toFixed(2).replace('.', ',')),
  });
}

// Nutzung im Eltern-Formular – ohne ControlValueAccessor:
// readonly invoiceForm = form(this.model, p => {
//   required(p.amount, { message: 'Betrag erforderlich.' });
//   min(p.amount, 5, { message: 'Mindestbetrag 5,00 €.' });
// });`,
      html: `<label for="amount">Rechnungsbetrag (EUR)</label>
<app-euro-input id="amount" [formField]="invoiceForm.amount" />

@if (invoiceForm.amount().touched() && invoiceForm.amount().invalid()) {
  <p>{{ invoiceForm.amount().errors()[0].message }}</p>
}
<p>Modellwert (number | null): {{ model().amount }}</p>`,
    },
    demo: { flow: true },
  },

  {
    id: 'compatForm',
    name: 'compatForm',
    source: 'angular',
    importPath: '@angular/forms/signals/compat',
    importSymbols: ['compatForm', 'extractValue', 'SignalFormControl', 'NG_STATUS_CLASSES'],
    category: 'forms',
    useCases: ['forms', 'validation'],
    concepts: ['writable', 'schema', 'injection-context'],
    tags: ['migration', 'reactive forms', 'FormControl', 'SignalFormControl', 'extractValue', 'NG_STATUS_CLASSES', 'compat'],
    summary: 'Brücke für die schrittweise Migration von Reactive Forms zu Signal Forms: mischt FormControl-Instanzen im Model-Signal, entpackt Werte mit extractValue() und ergänzt SignalFormControl + NG_STATUS_CLASSES.',
    purpose: [
      'Große Bestandsformulare lassen sich selten in einem Schritt umschreiben. `compatForm()` funktioniert wie `form()`, akzeptiert im Model-Signal aber bestehende Reactive-Forms-Controls (`FormControl`, `FormGroup`, `FormArray`) neben neuen Signal-Feldern – alle Status (`valid`, `dirty`, `touched`, `errorSummary`) werden gemeinsam aggregiert.',
      '`extractValue()` entpackt den gesamten Baum in reine Daten (optional gefiltert nach `{ dirty: true }`), `SignalFormControl` ermöglicht umgekehrt die Bottom-up-Migration einzelner Felder in einer bestehenden `FormGroup`, und `NG_STATUS_CLASSES` behält bestehende `.ng-invalid`/`.ng-touched`-CSS-Regeln bei.',
    ],
    signatures: [
      {
        label: 'Top-down-Migration mit compatForm',
        code: `declare function compatForm<TModel>(model: WritableSignal<TModel>): FieldTree<TModel>;
declare function compatForm<TModel>(model: WritableSignal<TModel>, schemaOrOptions: SchemaOrSchemaFn<TModel> | CompatFormOptions<TModel>): FieldTree<TModel>;
declare function compatForm<TModel>(model: WritableSignal<TModel>, schema: SchemaOrSchemaFn<TModel>, options: CompatFormOptions<TModel>): FieldTree<TModel>;`,
      },
      {
        label: 'Werte entpacken (optional gefiltert)',
        code: `declare function extractValue<T>(field: FieldTree<T>): RawValue<T>;
declare function extractValue<T>(field: FieldTree<T>, filter: ExtractFilter): DeepPartial<RawValue<T>>;`,
      },
      {
        label: 'Bottom-up-Migration & Legacy-CSS-Klassen',
        code: `declare class SignalFormControl<T> extends AbstractControl {
    readonly fieldTree: FieldTree<T>;
    readonly sourceValue: WritableSignal<T>;
}
declare const NG_STATUS_CLASSES: SignalFormsConfig['classes'];`,
      },
    ],
    params: [
      { name: 'model', type: 'WritableSignal<TModel>', description: 'Model-Signal, das neue Plain-Werte und bestehende `AbstractControl`-Instanzen mischen darf.' },
      { name: 'schema', type: 'SchemaOrSchemaFn<TModel>', description: 'Signal-Forms-Schema – gilt für alle nativen Felder (nicht für eingebettete `AbstractControl`s).', optional: true },
      { name: 'filter', type: 'ExtractFilter', description: 'Optional bei `extractValue(field, filter)`: `{ dirty?, touched?, enabled? }` für z. B. PATCH-Payloads.', optional: true },
    ],
    returns: {
      type: 'FieldTree<TModel>',
      description: 'Feldbaum, bei dem eingebettete Reactive-Controls über `field().control()` erreichbar sind, während `field().value()` direkt den Rohwert als Signal liefert.',
    },
    inputs: [
      { name: 'name (Signal-Feld)', type: 'string', description: 'Bereits migriertes Feld mit `[formField]` und Signal-Forms-Schema.' },
      { name: 'legacyEmail (FormControl)', type: 'FormControl<string>', description: 'Noch nicht migriertes Reactive-Control, gebunden via `[formControl]`.' },
    ],
    outputs: [
      { name: 'extractValue(profileForm)', type: 'RawValue<T>', description: 'Flaches JSON-Objekt ohne `FormControl`-Wrapper.' },
      { name: 'extractValue(f, { dirty: true })', type: 'DeepPartial<T>', description: 'Nur tatsächlich geänderte Felder (z. B. für PATCH).' },
      { name: 'profileForm().valid()', type: 'boolean', description: 'Vereint Signal-Forms- und Reactive-Forms-Validatoren.' },
    ],
    whenUseful: [
      'Top-down-Migration: Bestehende komplexe Reactive-Teilformulare zunächst unverändert einbetten und Feld für Feld ablösen.',
      'Bottom-up-Migration: Ein einzelnes neues Feld mit `new SignalFormControl(...)` in eine bestehende `FormGroup` einhängen.',
    ],
    onChange: 'Änderungen im eingebetteten `FormControl` (Wert, Status, `touched`, `dirty`, Fehler) werden über einen Compat-Adapter automatisch in die Signals des `FieldTree` gespiegelt, sodass `profileForm().valid()` und `extractValue()` immer synchron bleiben.',
    pitfalls: [
      'Auf `AbstractControl`-Pfaden in `compatForm` können **keine** Signal-Forms-Regeln (`required`, `validate`, …) registriert werden (`CompatSchemaPath` blockiert das schon zur Compile-Zeit) – bestehende Validatoren bleiben am `FormControl`, bis das Feld migriert ist.',
      '`model()` enthält weiterhin die `FormControl`-Instanz selbst (nicht deren String-Wert). Zum Serialisieren oder Senden immer `extractValue(myForm)` statt `model()` nutzen (`myForm.legacyEmail().value()` liefert dagegen schon den reinen Wert).',
      'Bestehende Styles auf `.ng-valid`, `.ng-invalid` oder `.ng-touched` greifen bei `[formField]` erst, wenn `provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })` bereitgestellt wird.',
      '`compatForm` ist bewusst als Übergangsbrücke gedacht: Sobald kein `AbstractControl` mehr im Modell steckt, auf `form()` wechseln und den `/compat`-Import entfernen.',
    ],
    comparison: [
      {
        kind: 'reactive-forms',
        title: 'Bottom-up mit SignalFormControl + NG_STATUS_CLASSES',
        text: 'Statt das äußere Formular zuerst umzustellen, kannst du auch einzelne Felder in einer bestehenden `FormGroup` mit `SignalFormControl` ersetzen und per `provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })` alte CSS-Selektoren weiterverwenden.',
        code: `const legacyGroup = new FormGroup({
  name: new SignalFormControl('', p => { required(p); }),
  email: new FormControl('', Validators.email),
});
// Im Template: <input [formField]="legacyGroup.controls.name.fieldTree">`,
      },
    ],
    related: ['form', 'applyEach', 'submit', 'toSignal'],
    links: [NG_DOCS.formsMigration, NG_DOCS.formsOverview],
    compatibility: angularCompat('`compatForm`, `extractValue`, `SignalFormControl` und `NG_STATUS_CLASSES` tragen in den Typings den Tag `@publicApi 22.0`.', '@angular/forms/signals/compat'),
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
    // Bereits migriert → natives Signal-Feld
    name: 'Ada Lovelace',
    // Noch Legacy → bestehendes Reactive FormControl
    legacyEmail: new FormControl('ada@example.com', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  readonly profileForm = compatForm(this.model, p => {
    required(p.name, { message: 'Name erforderlich.' });
    // p.legacyEmail nutzt weiter die Validators am FormControl
  });

  readonly payload = computed(() => extractValue(this.profileForm));
  readonly dirtyOnly = computed(() => extractValue(this.profileForm, { dirty: true }));
}`,
      html: `<label for="m-name">Name (Signal Form)</label>
<input id="m-name" [formField]="profileForm.name">

<label for="m-email">E-Mail (Legacy FormControl)</label>
<input id="m-email" type="email" [formControl]="profileForm.legacyEmail().control()">

<p>Gesamt gültig: {{ profileForm().valid() }} · Geändert: {{ profileForm().dirty() }}</p>
<pre>{{ payload() | json }}</pre>`,
    },
    demo: { flow: true },
  },
];
