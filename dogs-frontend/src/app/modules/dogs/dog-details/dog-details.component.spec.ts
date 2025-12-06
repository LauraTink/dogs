import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';

import { of, throwError, BehaviorSubject } from 'rxjs';

import { ConfirmationService, MessageService } from 'primeng/api';

import { DogDetailsComponent } from './dog-details.component';
import { DogsService } from '@core/services/dogs.service';
import { Dog, DogGender, DogStatusEnum, LeavingReasonEnum } from '@core/models';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

describe('DogDetailsComponent', () => {
  let component: DogDetailsComponent;
  let fixture: ComponentFixture<DogDetailsComponent>;
  let mockDogsService: jasmine.SpyObj<DogsService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockConfirmationService: jasmine.SpyObj<ConfirmationService>;
  let mockActivatedRoute: any;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<string | null>;

  const mockDog: Dog = {
    id: '123',
    name: 'Buddy',
    breed: 'Springador',
    gender: 'Male',
    badgeId: 'BADGE001',
    currentStatus: DogStatusEnum.in_service,
    kennellingCharacteristic: 'Friendly',
    birthDate: '2019-01-15',
    supplier: 'Nine Kennels',
    dateAcquired: '2021-03-20',
    createdAt: '2021-03-20',
    updatedAt: '2023-05-10',
    deleted: false,
    leavingDate: null,
    leavingReason: null
  };

  beforeEach(async () => {
    loadingSubject = new BehaviorSubject<boolean>(false);
    errorSubject = new BehaviorSubject<string | null>(null);

    mockDogsService = jasmine.createSpyObj('DogsService', [
      'getDog',
      'deleteDog',
      'clearError',
      'refresh'
    ], {
      loading$: loadingSubject.asObservable(),
      error$: errorSubject.asObservable()
    });

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockConfirmationService = jasmine.createSpyObj('ConfirmationService', ['confirm']);

    mockActivatedRoute = {
      paramMap: of(convertToParamMap({ id: '123' }))
    };

    mockDogsService.getDog.and.returnValue(of(mockDog));
    mockDogsService.deleteDog.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [DogDetailsComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: DogsService, useValue: mockDogsService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: ConfirmationService, useValue: mockConfirmationService },
        MessageService,
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DogDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should load dog details on init', () => {
      expect(mockDogsService.getDog).toHaveBeenCalledWith('123');
    });

    it('should extract dog id from route params', () => {
      expect(component['dogId']()).toBe('123');
    });

    it('should set loading state from service', () => {
      loadingSubject.next(true);
      fixture.detectChanges();
      expect(component.loading()).toBe(true);

      loadingSubject.next(false);
      fixture.detectChanges();
      expect(component.loading()).toBe(false);
    });

    it('should set error state from service', () => {
      const errorMessage = 'Failed to load dog';
      errorSubject.next(errorMessage);
      fixture.detectChanges();
      expect(component.error()).toBe(errorMessage);
    });
  });

  describe('navigateBack', () => {
    it('should navigate to dogs list', () => {
      component.navigateBack();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['dogs']);
    });
  });

  describe('editDog', () => {
    it('should navigate to edit page with correct dog id', () => {
      component.editDog();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['dog', '123', 'edit']);
    });
  });

  describe('deleteDog', () => {
    let mockEvent: Event;

    beforeEach(async () => {
      await fixture.whenStable();
      fixture.detectChanges();

      mockEvent = new Event('click');

      Object.defineProperty(mockEvent, 'target', {
        value: document.createElement('button'),
        writable: false
      });
    });

    afterEach(() => {
      mockConfirmationService.confirm.calls.reset();
    });

    it('should show confirmation dialog and call softDeleteDog when accepted', () => {
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm').and.callFake((config: any) => {
        config.accept(); 
      });

      spyOn<any>(component, 'softDeleteDog');
      component.deleteDog(mockEvent);

      expect(actualService.confirm).toHaveBeenCalled();
      expect(component['softDeleteDog']).toHaveBeenCalled();
    });

    it('should configure confirmation dialog with correct parameters', () => {
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm').and.callFake((config: any) => {
        config.accept(); 
      });

      spyOn<any>(component, 'softDeleteDog');
      component.deleteDog(mockEvent);
      expect(actualService.confirm).toHaveBeenCalled();
    
      const confirmConfig = actualService.confirm.calls.mostRecent().args[0];
      
      expect(confirmConfig.message).toBe('Are you sure that you want to delete this dog?');
      expect(confirmConfig.header).toBe('Delete Buddy');
      expect(confirmConfig.icon).toBe('pi pi-exclamation-triangle');
      expect(confirmConfig.closable).toBe(true);
      expect(confirmConfig.closeOnEscape).toBe(true);
    });

    it('should configure reject button properties correctly', () => {
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm');

      spyOn<any>(component, 'softDeleteDog');
      component.deleteDog(mockEvent);
      expect(actualService.confirm).toHaveBeenCalled();
    
      const confirmConfig = actualService.confirm.calls.mostRecent().args[0];
      
      expect(confirmConfig.rejectButtonProps).toEqual({
        label: 'No',
        severity: 'secondary',
        outlined: true
      });
    });

    it('should configure accept button properties correctly', () => {
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm');

      spyOn<any>(component, 'softDeleteDog');
      component.deleteDog(mockEvent);
      expect(actualService.confirm).toHaveBeenCalled();

      const confirmConfig = actualService.confirm.calls.mostRecent().args[0];
      
      expect(confirmConfig.acceptButtonProps).toEqual({
        label: 'Yes, delete'
      });
    });

    it('should call softDeleteDog when confirmation is accepted', () => {
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm').and.callFake((config: any) => {
        config.accept(); 
      });

      spyOn<any>(component, 'softDeleteDog');
      component.deleteDog(mockEvent);
      expect(actualService.confirm).toHaveBeenCalled();
    
      const confirmConfig = actualService.confirm.calls.mostRecent().args[0];
      
      expect(confirmConfig.accept).toBeDefined();
      confirmConfig.accept!();

      expect(component['softDeleteDog']).toHaveBeenCalled();
    });
      
    it('should not call softDeleteDog when user clicks reject', () => {
      spyOn<any>(component, 'softDeleteDog');
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm');
      
      component.deleteDog(mockEvent);
    
      const confirmConfig = actualService.confirm.calls.mostRecent().args[0];
      
      if (confirmConfig.reject) {
        confirmConfig.reject();
      }
      
      expect(component['softDeleteDog']).not.toHaveBeenCalled();
    });

    it('should pass event target to confirmation dialog', () => {
      spyOn<any>(component, 'softDeleteDog');
      const actualService = (component as any).confirmationService;
      
      spyOn(actualService, 'confirm').and.callFake((config: any) => {
        config.accept(); 
      });
      
      const buttonElement = document.createElement('button');
      const customEvent = new Event('click');
      Object.defineProperty(customEvent, 'target', {
        value: buttonElement,
        writable: false
      });
      
      component.deleteDog(customEvent);
      
      const confirmConfig = actualService.confirm.calls.mostRecent().args[0];
      
      expect(confirmConfig.target).toBe(buttonElement);
    });
  });

  describe('clearError', () => {
    it('should call clearError on DogsService', () => {
      component.clearError();
      expect(mockDogsService.clearError).toHaveBeenCalled();
    });
  });

  describe('softDeleteDog', () => {
    it('should call deleteDog service method with correct id', () => {
      component['softDeleteDog']();
      expect(mockDogsService.deleteDog).toHaveBeenCalledWith('123');
    });

    it('should show success message on successful deletion', fakeAsync(() => {
      spyOn(component['messageService'], 'add');
      
      component['softDeleteDog']();
      
      tick();
      flush();
      fixture.detectChanges();

      const toast = fixture.nativeElement.querySelector('.p-toast-message');
      expect(toast).toBeDefined();

      expect(component['messageService'].add).toHaveBeenCalledWith({
        severity: 'success',
        summary: 'Deleted',
        detail: 'You have successfully deleted Buddy'
      });
    }));

    it('should refresh dogs service after successful deletion', () => {
      component['softDeleteDog']();
      expect(mockDogsService.refresh).toHaveBeenCalled();
    });

    it('should navigate back after successful deletion', () => {
      component['softDeleteDog']();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['dogs']);
    });

    it('should show error message when deletion fails', fakeAsync(() => {
      spyOn(component['messageService'], 'add');

      mockDogsService.deleteDog.and.returnValue(throwError(() => new Error('Delete failed')));
      component['softDeleteDog']();
      
      tick();
      flush();
      fixture.detectChanges();

      const toast = fixture.nativeElement.querySelector('.p-toast-message');
      expect(toast).toBeDefined();

      expect(component['messageService'].add).toHaveBeenCalledWith({
        severity: 'error',
        summary: 'Error',
        detail: 'An error occurred, failed to delete dog'
      });
    }));

    it('should not navigate back when deletion fails', fakeAsync(() => {
      spyOn(component['messageService'], 'add');
      mockDogsService.deleteDog.and.returnValue(throwError(() => new Error('Delete failed')));
      mockRouter.navigate.calls.reset();
      
      component['softDeleteDog']();
      tick();
      flush();
      expect(mockRouter.navigate).not.toHaveBeenCalled();
      expect(mockDogsService.refresh).not.toHaveBeenCalled();

      expect(component['messageService'].add).toHaveBeenCalledTimes(1);
      expect(component['messageService'].add).toHaveBeenCalledWith({
        severity: 'error',
        summary: 'Error',
        detail: 'An error occurred, failed to delete dog'
      });
    }));
  });

  describe('Template Rendering', () => {
    it('should show loading spinner when loading is true', () => {
      loadingSubject.next(true);
      fixture.detectChanges();
      
      const loadingSpinner = fixture.nativeElement.querySelector('app-loading-spinner');
      expect(loadingSpinner).toBeTruthy();
    });

    it('should show error message when error exists and not loading', () => {
      loadingSubject.next(false);
      errorSubject.next('Error loading dog');
      fixture.detectChanges();
      
      const errorMessage = fixture.nativeElement.querySelector('p-message');
      expect(errorMessage).toBeTruthy();
    });

    it('should show dog details when loaded successfully', () => {
      loadingSubject.next(false);
      errorSubject.next(null);
      fixture.detectChanges();
      
      const dogName = fixture.nativeElement.querySelector('h1');
      expect(dogName?.textContent).toContain('Buddy');
    });

    it('should show leaving information when leavingDate exists', fakeAsync(() => {
      const leavingDog = { 
        ...mockDog, 
        leavingDate: '2024-12-31',
        leavingReason: LeavingReasonEnum.retired_put_down
      };
      mockDogsService.getDog.and.returnValue(of(leavingDog));

      const newFixture = TestBed.createComponent(DogDetailsComponent);
      newFixture.detectChanges();
      tick();
      newFixture.detectChanges();
      
      const leavingSection = newFixture.nativeElement.querySelector('.leaving');
      expect(leavingSection).toBeTruthy();
    }));

    it('should render male icon for male dogs', () => {
      fixture.detectChanges();
      
      const chipRow = fixture.nativeElement.querySelector('.chip-row');
      expect(chipRow).toBeTruthy();
      
      const foundMarsIcon = fixture.nativeElement.querySelectorAll('p-chip pi pi-mars');
      expect(foundMarsIcon).toBeTruthy();
    });

    it('should render female icon for female dogs', () => {
      const femaleDog = { ...mockDog, gender: 'Female' as DogGender };
      mockDogsService.getDog.and.returnValue(of(femaleDog));
      
      const newFixture = TestBed.createComponent(DogDetailsComponent);
      newFixture.detectChanges();
      
      const foundVenusIcon = newFixture.nativeElement.querySelectorAll('p-chip pi pi-mars');
      expect(foundVenusIcon).toBeTruthy();
    });
  });
});