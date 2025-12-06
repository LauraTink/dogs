import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { LoadingSpinnerComponent } from './loading-spinner.component';

describe('LoadingSpinnerComponent', () => {
  let component: LoadingSpinnerComponent;
  let fixture: ComponentFixture<LoadingSpinnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ LoadingSpinnerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoadingSpinnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should always display the PrimeNG progress spinner', () => {
    const spinner = fixture.debugElement.query(By.css('p-progressSpinner'));
    expect(spinner).toBeTruthy();
    expect(spinner.attributes['strokeWidth']).toBe('3');
  });

  it('should display the loading text when provided', () => {
    const testText = 'Processing transaction...';
    fixture.componentRef.setInput('loadingText', testText);
    fixture.detectChanges();

    const pTag = fixture.debugElement.query(By.css('p'));
    expect(pTag).toBeTruthy();
    expect(pTag.nativeElement.textContent).toContain(testText);
  });

  it('should NOT display the text paragraph if loadingText is empty/undefined', () => {
    fixture.detectChanges();

    const pTag = fixture.debugElement.query(By.css('p'));
    expect(pTag).toBeNull();
  });
});