import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { of, BehaviorSubject, throwError } from 'rxjs';

import { MessageService } from 'primeng/api';

import { DogEditComponent } from './dog-edit.component';
import { DogsService } from '@core/services/dogs.service';
import { Dog, DogStatusEnum } from '@core/models';
import { By } from '@angular/platform-browser';

describe('DogEditComponent', () => {
  let component: DogEditComponent;
  let fixture: ComponentFixture<DogEditComponent>;
  let dogsService: jasmine.SpyObj<DogsService>;
  let router: jasmine.SpyObj<Router>;
  let activatedRoute: any;

  const mockDog: Dog = {
    id: '123',
    name: 'Buddy',
    breed: 'Springador',
    gender: 'Male',
    supplier: 'K9 Training Center',
    badgeId: 'K9-001',
    birthDate: '2020-01-15',
    dateAcquired: '2021-06-20',
    currentStatus: DogStatusEnum.in_service,
    kennellingCharacteristic: 'Friendly',
    leavingDate: null,
    leavingReason: null,
    createdAt: '2020-02-22',
    updatedAt: '2021-03-12',
    deleted: false
  };

  const mockDogWithLeavingDate: Dog = {
    ...mockDog,
    currentStatus: DogStatusEnum.left,
    leavingDate: '2024-12-01',
    leavingReason: 'Retired (Re-housed)'
  };

  beforeEach(async () => {
    const dogsServiceSpy = jasmine.createSpyObj('DogsService', [
      'getDog',
      'updateDog',
      'refresh',
      'clearError'
    ]);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    dogsServiceSpy.loading$ = new BehaviorSubject<boolean>(false);
    dogsServiceSpy.error$ = new BehaviorSubject<string | null>(null);
    dogsServiceSpy.getDog.and.returnValue(of(mockDog));
    dogsServiceSpy.updateDog.and.returnValue(of(mockDog));

    activatedRoute = {
      paramMap: of({
        get: (key: string) => key === 'id' ? '123' : null
      })
    };

    await TestBed.configureTestingModule({
      imports: [DogEditComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: DogsService, useValue: dogsServiceSpy },
        { provide: Router, useValue: routerSpy },
        MessageService,
        { provide: ActivatedRoute, useValue: activatedRoute }
      ]
    }).compileComponents();

    dogsService = TestBed.inject(DogsService) as jasmine.SpyObj<DogsService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    fixture = TestBed.createComponent(DogEditComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize form with empty values', () => {
      expect(component.editDogForm).toBeDefined();
      expect(component.editDogForm.get('name')?.value).toBe('');
      expect(component.editDogForm.get('breed')?.value).toBe('');
    });

    it('should load dog data on init', () => {
      fixture.detectChanges();
      expect(dogsService.getDog).toHaveBeenCalledWith('123');
    });

    it('should patch form with dog data when dog is loaded', (done) => {
      fixture.detectChanges();
      
      setTimeout(() => {
        expect(component.editDogForm.get('name')?.value).toBe('Buddy');
        expect(component.editDogForm.get('breed')?.value).toBe('Springador');
        expect(component.editDogForm.get('supplier')?.value).toBe('K9 Training Center');
        expect(component.editDogForm.get('badgeId')?.value).toBe('K9-001');
        expect(component.editDogForm.get('gender')?.value).toBe('Male');
        expect(component.editDogForm.get('currentStatus')?.value).toBe('In Service');
        done();
      }, 100);
    });

    it('should convert string dates to Date objects when patching form', (done) => {
      fixture.detectChanges();
      
      setTimeout(() => {
        const birthDate = component.editDogForm.get('birthDate')?.value;
        const dateAcquired = component.editDogForm.get('dateAcquired')?.value;
        
        expect(birthDate).toBeInstanceOf(Date);
        expect(dateAcquired).toBeInstanceOf(Date);
        done();
      }, 100);
    });
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should require name field', () => {
      const nameControl = component.editDogForm.get('name');
      nameControl?.setValue('');
      expect(nameControl?.hasError('required')).toBe(true);
    });

    it('should require breed field', () => {
      const breedControl = component.editDogForm.get('breed');
      breedControl?.setValue('');
      expect(breedControl?.hasError('required')).toBe(true);
    });

    it('should require supplier field', () => {
      const supplierControl = component.editDogForm.get('supplier');
      supplierControl?.setValue('');
      expect(supplierControl?.hasError('required')).toBe(true);
    });

    it('should require badgeId field', () => {
      const badgeIdControl = component.editDogForm.get('badgeId');
      badgeIdControl?.setValue('');
      expect(badgeIdControl?.hasError('required')).toBe(true);
    });

    it('should require gender field', () => {
      const genderControl = component.editDogForm.get('gender');
      genderControl?.setValue('');
      expect(genderControl?.hasError('required')).toBe(true);
    });

    it('should require birthDate field', () => {
      const birthDateControl = component.editDogForm.get('birthDate');
      birthDateControl?.setValue(null);
      expect(birthDateControl?.hasError('required')).toBe(true);
    });

    it('should require dateAcquired field', () => {
      const dateAcquiredControl = component.editDogForm.get('dateAcquired');
      dateAcquiredControl?.setValue(null);
      expect(dateAcquiredControl?.hasError('required')).toBe(true);
    });

    it('should require currentStatus field', () => {
      const currentStatusControl = component.editDogForm.get('currentStatus');
      currentStatusControl?.setValue(null);
      expect(currentStatusControl?.hasError('required')).toBe(true);
    });

    it('should make form invalid when required fields are empty', () => {
      component.editDogForm.patchValue({
        name: '',
        breed: '',
        supplier: '',
        badgeId: '',
        gender: '',
        birthDate: null,
        dateAcquired: null,
        currentStatus: null
      });
      expect(component.editDogForm.valid).toBe(false);
    });

    it('should make form valid when all required fields are filled', (done) => {
      setTimeout(() => {
        expect(component.editDogForm.valid).toBe(true);
        done();
      }, 100);
    });
  });

  describe('Leaving Date logic', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should require leaving date when status is "Left"', (done) => {
      setTimeout(() => {
        component.editDogForm.get('currentStatus')?.setValue('Left');
        fixture.detectChanges();
        
        setTimeout(() => {
          const leavingDateControl = component.editDogForm.get('leavingDate');
          expect(leavingDateControl?.hasError('required')).toBe(true);

          const errorMessage = fixture.debugElement.query(By.css('p-message[severity="error"]'));
          expect(errorMessage).withContext('Error message element should exist');
          expect(errorMessage.nativeElement.textContent).toContain('Leaving date is requred when status is set to "Left"');
          done();
        }, 50);
      }, 100);
    });

    it('should not require leaving date when status is not "Left"', (done) => {
      setTimeout(() => {
        component.editDogForm.get('currentStatus')?.setValue('In Service');
        fixture.detectChanges();
        
        setTimeout(() => {
          const leavingDateControl = component.editDogForm.get('leavingDate');
          expect(leavingDateControl?.hasError('required')).toBe(false);
          done();
        }, 50);
      }, 100);
    });

    it('should show leaving reason field when leaving date is set', (done) => {
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(new Date('2024-12-01'));
        fixture.detectChanges();
        
        setTimeout(() => {
          expect(component.showLeavingReason()).toBe(true);
          expect(component.editDogForm.contains('leavingReason')).toBe(true);
          done();
        }, 50);
      }, 100);
    });

    it('should hide leaving reason field when leaving date is null', (done) => {
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(null);
        fixture.detectChanges();
        
        setTimeout(() => {
          expect(component.showLeavingReason()).toBe(false);
          done();
        }, 50);
      }, 100);
    });

    it('should require leaving reason when leaving date is set', (done) => {
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(new Date('2024-12-01'));
        fixture.detectChanges();
        
        setTimeout(() => {
          const leavingReasonControl = component.editDogForm.get('leavingReason');
          expect(leavingReasonControl?.hasError('required')).toBe(true);

          const errorMessage = fixture.debugElement.query(By.css('p-message[severity="error"]'));
          expect(errorMessage).withContext('Error message element should exist');
          expect(errorMessage.nativeElement.textContent).toContain('Leaving reason is requred when entering a leaving date');
          done();
        }, 50);
      }, 100);
    });

    it('should clear leaving reason value when leaving date is cleared', (done) => {
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(new Date('2024-12-01'));
        fixture.detectChanges();
        component.resetDate();
        fixture.detectChanges();
        
        setTimeout(() => {
          const leavingReasonControl = component.editDogForm.get('leavingReason');
          expect(leavingReasonControl?.value).toBe(null);
          done();
        }, 50);
      }, 100);
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should call updateDog service method on valid form submission', (done) => {
      setTimeout(() => {
        component.onSubmit();
        expect(dogsService.updateDog).toHaveBeenCalled();
        done();
      }, 100);
    });

    it('should not call updateDog if form is invalid', () => {
      component.editDogForm.patchValue({
        name: '',
        breed: '',
        supplier: '',
        badgeId: ''
      });
      
      component.onSubmit();
      expect(dogsService.updateDog).not.toHaveBeenCalled();
    });

    it('should navigate back after successful update', (done) => {
      dogsService.updateDog.and.returnValue(of(mockDog));
      
      setTimeout(() => {
        component.onSubmit();
        
        setTimeout(() => {
          expect(router.navigate).toHaveBeenCalledWith(['dog', '123']);
          done();
        }, 50);
      }, 100);
    });

    it('should show success toast message after successful update', fakeAsync(() => {
      spyOn(component['messageService'], 'add');

      component.editDogForm.patchValue({ 
        name: mockDog.name,
        breed: mockDog.breed,
        supplier: mockDog.supplier,
        badgeId: mockDog.badgeId,
        gender: mockDog.gender,
        birthDate: new Date(mockDog.birthDate),
        dateAcquired: new Date(mockDog.dateAcquired),
        currentStatus: mockDog.currentStatus,
        kennellingCharacteristic: '',
        leavingDate: null,
        leavingReason: null
      }); 
      
      component.onSubmit();
      tick();
      flush();
      fixture.detectChanges();

      const toast = fixture.nativeElement.querySelector('.p-toast-message');
      expect(toast).toBeDefined();
        
      expect(component['messageService'].add).toHaveBeenCalledWith({
        severity: 'success',
        summary: 'Updated',
        detail: `You have successfully updated ${mockDog.name}`
      });
    }));

    it('should show success toast message after successful update', fakeAsync(() => {
      spyOn(component['messageService'], 'add');

      component.editDogForm.patchValue({ 
        name: mockDog.name,
        breed: mockDog.breed,
        supplier: mockDog.supplier,
        badgeId: mockDog.badgeId,
        gender: mockDog.gender,
        birthDate: new Date(mockDog.birthDate),
        dateAcquired: new Date(mockDog.dateAcquired),
        currentStatus: mockDog.currentStatus,
        kennellingCharacteristic: '',
        leavingDate: null,
        leavingReason: null
      }); 

      dogsService.updateDog.and.returnValue(of(mockDog));
      
      component.onSubmit();
      tick();
      flush();
      fixture.detectChanges();

      const toast = fixture.nativeElement.querySelector('.p-toast-message');
      expect(toast).toBeDefined();
        
      expect(component['messageService'].add).toHaveBeenCalledWith({
        severity: 'success',
        summary: 'Updated',
        detail: `You have successfully updated ${mockDog?.name}`
      });
    }));

    it('should show error toast message after failing to update', fakeAsync(() => {
      spyOn(component['messageService'], 'add');

      component.editDogForm.patchValue({ 
        name: mockDog.name,
        breed: mockDog.breed,
        supplier: mockDog.supplier,
        badgeId: mockDog.badgeId,
        gender: mockDog.gender,
        birthDate: new Date(mockDog.birthDate),
        dateAcquired: new Date(mockDog.dateAcquired),
        currentStatus: mockDog.currentStatus,
        kennellingCharacteristic: '',
        leavingDate: null,
        leavingReason: null
      }); 

      dogsService.updateDog.and.returnValue(throwError(() => new Error('API Error')));
      
      component.onSubmit();
      tick();
      flush();
      fixture.detectChanges();

      const toast = fixture.nativeElement.querySelector('.p-toast-message');
      expect(toast).toBeDefined();
      
      expect(component['messageService'].add).toHaveBeenCalledWith({
        severity: 'error',
        summary: 'Error',
        detail: 'An error occurred, failed to update dog details'
      });
    }));

    it('should refresh dogs service after successful update', (done) => {
      dogsService.updateDog.and.returnValue(of(mockDog));
      
      setTimeout(() => {
        component.onSubmit();
        
        setTimeout(() => {
          expect(dogsService.refresh).toHaveBeenCalled();
          done();
        }, 50);
      }, 100);
    });

    it('should not include leaving reason in form data when leaving date is undefined', (done) => {
      dogsService.getDog.and.returnValue(of(mockDog));
      fixture = TestBed.createComponent(DogEditComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      
      setTimeout(() => {
        component.editDogForm.get('leavingReason')?.setValue('Retired (Re-housed)');
        
        setTimeout(() => {
          component.onSubmit();
          
          dogsService.updateDog.calls.mostRecent().args;

          const callArgs = dogsService.updateDog.calls.mostRecent().args;
          expect(callArgs[1]).toEqual(jasmine.objectContaining({
            leavingReason: null
          }));

          done();
        }, 50);
      }, 100);
    });

    it('should include leaving reason in form data when leaving date is valid', (done) => {
      dogsService.getDog.and.returnValue(of(mockDogWithLeavingDate));
      fixture = TestBed.createComponent(DogEditComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(new Date('2024-12-01'));
        component.editDogForm.get('leavingReason')?.setValue('Retired (Re-housed)');
        
        setTimeout(() => {
          component.onSubmit();
          
          const callArgs = dogsService.updateDog.calls.mostRecent().args;
          expect(callArgs[1]).toEqual(jasmine.objectContaining({
            leavingReason: 'Retired (Re-housed)'
          }));
          done();
        }, 50);
      }, 100);
    });
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should reset leaving date and reason', (done) => {
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(new Date('2024-12-01'));
        component.editDogForm.get('leavingReason')?.setValue('Retired (Put Down)');
        
        component.resetDate();
        
        expect(component.editDogForm.get('leavingDate')?.value).toBeNull();
        expect(component.editDogForm.get('leavingReason')?.value).toBeUndefined();
        done();
      }, 100);
    });

    it('should clear error when clearError is called', () => {
      component.clearError();
      expect(dogsService.clearError).toHaveBeenCalled();
    });

    it('should navigate back to dog detail page', (done) => {
      setTimeout(() => {
        component.navigateBack();
        expect(router.navigate).toHaveBeenCalledWith(['dog', '123']);
        done();
      }, 100);
    });
  });

  describe('Loading and Error States', () => {
    it('should display loading state', () => {
      (dogsService.loading$ as BehaviorSubject<boolean>).next(true);
      fixture.detectChanges();
      
      expect(component.loading()).toBe(true);
    });

    it('should display error state', () => {
      (dogsService.error$ as BehaviorSubject<string | null>).next('Error loading dog');
      fixture.detectChanges();
      
      expect(component.error()).toBe('Error loading dog');
    });

    it('should not display error when loading', () => {
      (dogsService.loading$ as BehaviorSubject<boolean>).next(true);
      (dogsService.error$ as BehaviorSubject<string | null>).next('Error');
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement;
      const errorMessage = compiled.querySelector('p-message[severity="error"]');
      expect(errorMessage).toBeNull();
    });
  });

  describe('Date Formatting', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should format dates correctly in form submission', (done) => {
      setTimeout(() => {
        component.onSubmit();
        
        const callArgs = dogsService.updateDog.calls.mostRecent().args;
        const formData = callArgs[1];
        
        expect(formData.birthDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(formData.dateAcquired).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        done();
      }, 100);
    });

    it('should handle null dates correctly', (done) => {
      setTimeout(() => {
        component.editDogForm.get('leavingDate')?.setValue(null);
        component.onSubmit();
        
        const callArgs = dogsService.updateDog.calls.mostRecent().args;
        const formData = callArgs[1];
        
        expect(formData.leavingDate).toBeNull();
        done();
      }, 100);
    });
  });
});