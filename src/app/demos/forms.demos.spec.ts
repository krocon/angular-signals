import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormDebounceDemo } from './form-debounce.demo';
import {
  ApplyEachDemo,
  ApplyWhenDemo,
  CompatFormDemo,
  FormDemo,
  SubmitDemo,
  TransformedValueDemo,
  ValidateAsyncDemo,
  ValidateTreeDemo,
} from './forms.demos';

describe('Signal Forms demos', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('FormDemo binds model, validates fields, and resets cleanly', async () => {
    const fixture = TestBed.createComponent(FormDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    expect(cmp.regForm().valid()).toBe(false);
    expect(cmp.regForm().dirty()).toBe(false);
    cmp.fillValid();
    await fixture.whenStable();
    expect(cmp.regForm().valid()).toBe(true);
    expect(cmp.model().name).toBe('Ada Lovelace');

    cmp.resetAll();
    await fixture.whenStable();
    expect(cmp.regForm().valid()).toBe(false);
    expect(cmp.regForm().dirty()).toBe(false);
  });

  it('ApplyEachDemo validates nested address and dynamic array items', async () => {
    const fixture = TestBed.createComponent(ApplyEachDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    expect(cmp.orderForm().valid()).toBe(true);
    expect(cmp.total()).toBe(113);

    cmp.addItem();
    await fixture.whenStable();
    expect(cmp.orderForm().valid()).toBe(false);
    expect(cmp.orderForm().errors().length).toBe(0);
    expect(cmp.orderForm().errorSummary().length).toBe(1);

    cmp.removeItem(2);
    cmp.removeItem(1);
    cmp.removeItem(0);
    await fixture.whenStable();
    expect(cmp.orderForm.items().errors()[0]?.kind).toBe('minLength');
  });

  it('ApplyWhenDemo excludes hidden and disabled fields from parent validity', async () => {
    const fixture = TestBed.createComponent(ApplyWhenDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    // pickup mode + non-business: empty address & vatId do not invalidate form
    expect(cmp.checkoutForm.address().hidden()).toBe(true);
    expect(cmp.checkoutForm.vatId().disabled()).toBe(true);
    expect(cmp.checkoutForm.vatId().disabledReasons().length).toBe(1);
    expect(cmp.checkoutForm.orderRef().readonly()).toBe(true);
    expect(cmp.checkoutForm().valid()).toBe(true);

    // shipping mode activates addressSchema
    cmp.model.update(m => ({ ...m, delivery: 'shipping' }));
    await fixture.whenStable();
    expect(cmp.checkoutForm.address().hidden()).toBe(false);
    expect(cmp.checkoutForm().valid()).toBe(false);
  });

  it('ValidateTreeDemo targets cross-field errors onto child fields', async () => {
    const fixture = TestBed.createComponent(ValidateTreeDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    expect(cmp.securityForm().errors().length).toBe(0);
    expect(cmp.securityForm.confirm().errors()[0]?.kind).toBe('mismatch');
    expect(cmp.securityForm.endDate().errors()[0]?.kind).toBe('dateOrder');

    cmp.fillValid();
    await fixture.whenStable();
    expect(cmp.securityForm().valid()).toBe(true);
  });

  it('ValidateAsyncDemo skips async requests while sync validation fails', async () => {
    const fixture = TestBed.createComponent(ValidateAsyncDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    // starts with "ab" (< 3 chars) → sync minLength fails, 0 async requests
    expect(cmp.userForm.username().invalid()).toBe(true);
    expect(cmp.requests()).toBe(0);
  });

  it('FormDebounceDemo updates controlValue immediately and flushes on markAsTouched', async () => {
    const fixture = TestBed.createComponent(FormDebounceDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    cmp.searchForm.query().controlValue.set('signals');
    await fixture.whenStable();
    expect(cmp.searchForm.query().controlValue()).toBe('signals');
    expect(cmp.model().query).toBe('');

    cmp.flushNow();
    await fixture.whenStable();
    expect(cmp.model().query).toBe('signals');
  });

  it('SubmitDemo renders with FormRoot and validates before action', async () => {
    const fixture = TestBed.createComponent(SubmitDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    expect(formEl.hasAttribute('novalidate')).toBe(true);
    formEl.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(cmp.actionRuns()).toBe(0);
    expect(cmp.bookingForm.email().touched()).toBe(true);
  });

  it('TransformedValueDemo parses localized numbers and reports parseErrors automatically', async () => {
    const fixture = TestBed.createComponent(TransformedValueDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;
    const inputEl = fixture.nativeElement.querySelector('#tv-amount') as HTMLInputElement;

    expect(inputEl.value).toBe('19,90');
    expect(cmp.invoiceForm.amount().valid()).toBe(true);

    // Enter unparseable text
    inputEl.value = 'abc';
    inputEl.dispatchEvent(new Event('input'));
    inputEl.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(cmp.model().amount).toBe(19.9);
    expect(cmp.invoiceForm.amount().touched()).toBe(true);
    expect(cmp.invoiceForm.amount().errors()[0]?.kind).toBe('parse');

    // Enter valid localized number
    inputEl.value = '42,75';
    inputEl.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(cmp.model().amount).toBe(42.75);
    expect(cmp.invoiceForm.amount().valid()).toBe(true);
  });

  it('CompatFormDemo supports both top-down compatForm and bottom-up SignalFormControl', async () => {
    const fixture = TestBed.createComponent(CompatFormDemo);
    await fixture.whenStable();
    const cmp = fixture.componentInstance;

    expect(cmp.profileForm().valid()).toBe(true);
    expect(JSON.parse(cmp.fullExtractJson())).toEqual({
      name: 'Ada Lovelace',
      legacyEmail: 'ada@example.com',
    });

    // Invalid value on embedded Reactive FormControl updates unified Signal Form validity
    cmp.model().legacyEmail.setValue('not-an-email');
    cmp.model().legacyEmail.markAsDirty();
    await fixture.whenStable();
    expect(cmp.profileForm().valid()).toBe(false);
    expect(JSON.parse(cmp.dirtyExtractJson())).toEqual({ legacyEmail: 'not-an-email' });

    // Switch to bottom-up SignalFormControl mode
    cmp.mode.set('bottom-up');
    await fixture.whenStable();
    expect(cmp.bottomUp().valid).toBe(true);
    cmp.legacyGroup.controls.name.fieldTree().value.set('');
    await fixture.whenStable();
    expect(cmp.bottomUp().valid).toBe(false);
  });
});
