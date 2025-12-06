import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BehaviorSubject } from 'rxjs';

import { PaginatorState } from 'primeng/paginator';

import { DogsListComponent } from './dogs-list.component';
import { DogsService } from '@core/services/dogs.service';
import { Dog, DogFilter, DogStatusEnum } from '@core/models';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

describe('DogsListComponent', () => {
  let component: DogsListComponent;
  let fixture: ComponentFixture<DogsListComponent>;
  let mockDogsService: jasmine.SpyObj<DogsService>;
  let dogsSubject: BehaviorSubject<Dog[]>;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<string | null>;
  let totalSubject: BehaviorSubject<number>;
  let sizeSubject: BehaviorSubject<number>;
  let pageSubject: BehaviorSubject<number>;
  let statusCountsSubject: BehaviorSubject<any>;

  const mockDogs: Dog[] = [
    {
      id: '1',
      name: 'Max',
      breed: 'German Shepherd',
      supplier: 'ABC Kennels',
      badgeId: 'BADGE001',
      gender: 'Male',
      currentStatus: DogStatusEnum.in_service,
      kennellingCharacteristic: 'Friendly',
      birthDate: '2020-01-15',
      dateAcquired: '2021-06-20',
      leavingDate: null,
      leavingReason: null,
      createdAt: '2020-02-22',
      updatedAt: '2021-03-12',
      deleted: false
    },
    {
      id: '2',
      name: 'Bella',
      breed: 'Labrador',
      supplier: 'XYZ Kennels',
      gender: 'Female',
      badgeId: 'BADGE002',
      currentStatus: DogStatusEnum.in_training,
      kennellingCharacteristic: 'Energetic',
      birthDate: '2021-06-10',
      dateAcquired: '2022-01-15',
      leavingDate: null,
      leavingReason: null,
      createdAt: '2022-01-15',
      updatedAt: '2023-08-20',
      deleted: false
    }
  ];

  const mockStatusCounts = {
    active: 10,
    training: 5,
    retired: 3
  };

  beforeEach(async () => {
    dogsSubject = new BehaviorSubject<Dog[]>(mockDogs);
    loadingSubject = new BehaviorSubject<boolean>(false);
    errorSubject = new BehaviorSubject<string | null>(null);
    totalSubject = new BehaviorSubject<number>(50);
    sizeSubject = new BehaviorSubject<number>(10);
    pageSubject = new BehaviorSubject<number>(1);
    statusCountsSubject = new BehaviorSubject<any>(mockStatusCounts);

    mockDogsService = jasmine.createSpyObj('DogsService', [
      'loadDogs',
      'clearError',
      'setFilter',
      'setIncludeDeleted',
      'setSize',
      'setPage'
    ], {
      dogs$: dogsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      error$: errorSubject.asObservable(),
      total$: totalSubject.asObservable(),
      size$: sizeSubject.asObservable(),
      page$: pageSubject.asObservable(),
      statusCounts$: statusCountsSubject.asObservable()
    });

    await TestBed.configureTestingModule({
      imports: [DogsListComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: DogsService, useValue: mockDogsService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DogsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should load dogs on initialization', () => {
      expect(mockDogsService.loadDogs).toHaveBeenCalled();
    });

    it('should initialize with dogs from service', () => {
      expect(component.dogs()).toEqual(mockDogs);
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
      const errorMessage = 'Failed to load dogs';
      errorSubject.next(errorMessage);
      fixture.detectChanges();
      expect(component.error()).toBe(errorMessage);
    });

    it('should set pagination values from service', () => {
      expect(component.total()).toBe(50);
      expect(component.size()).toBe(10);
      expect(component.page()).toBe(1);
    });

    it('should set status counts from service', () => {
      expect(component.statusCounts()).toEqual(mockStatusCounts);
    });

    it('should initialize showFilterOptions as false', () => {
      expect(component.showFilterOptions()).toBe(false);
    });

    it('should initialize pagination counter to 10', () => {
      expect(component.paginationCounter).toBe(10);
    });

    it('should have correct pagination options', () => {
      expect(component.paginationOptions).toEqual([
        { label: 5, value: 5 },
        { label: 10, value: 10 },
        { label: 20, value: 20 },
        { label: 50, value: 50 }
      ]);
    });
  });

  describe('dogsLength computed', () => {
    it('should return correct length when dogs exist', () => {
      expect(component.dogsLength()).toBe(2);
    });

    it('should return 0 when dogs array is empty', () => {
      dogsSubject.next([]);
      fixture.detectChanges();
      expect(component.dogsLength()).toBe(0);
    });

    it('should return 0 when dogs is undefined', () => {
      dogsSubject.next(undefined as any);
      fixture.detectChanges();
      expect(component.dogsLength()).toBe(0);
    });
  });

  describe('clearError', () => {
    it('should call clearError on DogsService', () => {
      component.clearError();
      expect(mockDogsService.clearError).toHaveBeenCalled();
    });
  });

  describe('onFilterChange', () => {
    it('should call setFilter on DogsService with correct filter', () => {
      const filter: DogFilter = {
        supplier: 'ABC',
        breed: 'German Shepherd'
      };
      
      component.onFilterChange(filter);
      expect(mockDogsService.setFilter).toHaveBeenCalledWith(filter);
    });
  });

  describe('onIncludeDeletedChange', () => {
    it('should call setIncludeDeleted on DogsService with true', () => {
      component.onIncludeDeletedChange(true);
      expect(mockDogsService.setIncludeDeleted).toHaveBeenCalledWith(true);
    });

    it('should call setIncludeDeleted on DogsService with false', () => {
      component.onIncludeDeletedChange(false);
      expect(mockDogsService.setIncludeDeleted).toHaveBeenCalledWith(false);
    });
  });

  describe('onPageSizeChange', () => {
    it('should call setSize on DogsService with new size', () => {
      component.onPageSizeChange(20);
      expect(mockDogsService.setSize).toHaveBeenCalledWith(20);
    });

    it('should handle different page sizes', () => {
      const sizes = [5, 10, 20, 50];
      
      sizes.forEach(size => {
        mockDogsService.setSize.calls.reset();
        component.onPageSizeChange(size);
        expect(mockDogsService.setSize).toHaveBeenCalledWith(size);
      });
    });
  });

  describe('onPageChange', () => {
    it('should calculate and set correct page and size', () => {
      const event: PaginatorState = {
        first: 10,
        rows: 10,
        page: 1,
        pageCount: 5
      };

      component.onPageChange(event);

      expect(mockDogsService.setSize).toHaveBeenCalledWith(10);
      expect(mockDogsService.setPage).toHaveBeenCalledWith(2);
    });

    it('should handle first page correctly', () => {
      const event: PaginatorState = {
        first: 0,
        rows: 10,
        page: 0,
        pageCount: 5
      };

      component.onPageChange(event);

      expect(mockDogsService.setSize).toHaveBeenCalledWith(10);
      expect(mockDogsService.setPage).toHaveBeenCalledWith(1);
    });

    it('should handle different page sizes', () => {
      const event: PaginatorState = {
        first: 20,
        rows: 20,
        page: 1,
        pageCount: 3
      };

      component.onPageChange(event);

      expect(mockDogsService.setSize).toHaveBeenCalledWith(20);
      expect(mockDogsService.setPage).toHaveBeenCalledWith(2);
    });

    it('should handle page 3 correctly', () => {
      const event: PaginatorState = {
        first: 40,
        rows: 20,
        page: 2,
        pageCount: 3
      };

      component.onPageChange(event);

      expect(mockDogsService.setSize).toHaveBeenCalledWith(20);
      expect(mockDogsService.setPage).toHaveBeenCalledWith(3);
    });

    it('should use default values when first is undefined', () => {
      const event: PaginatorState = {
        first: undefined,
        rows: 10,
        page: 0,
        pageCount: 5
      };

      component.onPageChange(event);

      expect(mockDogsService.setSize).toHaveBeenCalledWith(10);
      expect(mockDogsService.setPage).toHaveBeenCalledWith(1);
    });

    it('should use default values when rows is undefined', () => {
      const event: PaginatorState = {
        first: 0,
        rows: undefined,
        page: 0,
        pageCount: 5
      };

      component.onPageChange(event);

      expect(mockDogsService.setSize).toHaveBeenCalledWith(10);
      expect(mockDogsService.setPage).toHaveBeenCalledWith(1);
    });
  });

  describe('showFilterOptions toggle', () => {
    it('should toggle showFilterOptions when filter button is clicked', () => {
      expect(component.showFilterOptions()).toBe(false);
      
      component.showFilterOptions.set(true);
      expect(component.showFilterOptions()).toBe(true);
      
      component.showFilterOptions.set(false);
      expect(component.showFilterOptions()).toBe(false);
    });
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
      errorSubject.next('Error loading dogs');
      fixture.detectChanges();
      
      const errorMessage = fixture.nativeElement.querySelector('p-message');
      expect(errorMessage).toBeTruthy();
    });

    it('should not show error message when loading', () => {
      loadingSubject.next(true);
      errorSubject.next('Error loading dogs');
      fixture.detectChanges();
      
      const errorMessage = fixture.nativeElement.querySelector('p-message');
      expect(errorMessage).toBeFalsy();
    });

    it('should show dogs grid when loaded successfully', () => {
      loadingSubject.next(false);
      errorSubject.next(null);
      fixture.detectChanges();
      
      const dogsGrid = fixture.nativeElement.querySelector('.dogs-grid');
      expect(dogsGrid).toBeTruthy();
    });

    it('should render correct number of dog cards', () => {
      loadingSubject.next(false);
      errorSubject.next(null);
      fixture.detectChanges();
      
      const dogCards = fixture.nativeElement.querySelectorAll('app-dog-card');
      expect(dogCards.length).toBe(2);
    });

    it('should show empty state when no dogs found', () => {
      dogsSubject.next([]);
      loadingSubject.next(false);
      errorSubject.next(null);
      fixture.detectChanges();
      
      const emptyState = fixture.nativeElement.querySelector('.empty-state');
      expect(emptyState).toBeTruthy();
      expect(emptyState.textContent).toContain('No dogs found');
    });

    it('should show filter options when showFilterOptions is true', () => {
      component.showFilterOptions.set(true);
      fixture.detectChanges();
      
      const toolbar = fixture.nativeElement.querySelector('app-dog-filter-toolbar');
      expect(toolbar).toBeTruthy();
    });

    it('should hide filter options when showFilterOptions is false', () => {
      component.showFilterOptions.set(false);
      fixture.detectChanges();
      
      const toolbar = fixture.nativeElement.querySelector('app-dog-filter-toolbar');
      expect(toolbar).toBeFalsy();
    });

    it('should show pagination when dogs exist', () => {
      dogsSubject.next(mockDogs);
      totalSubject.next(50);
      fixture.detectChanges();
      
      const paginator = fixture.nativeElement.querySelector('p-paginator');
      expect(paginator).toBeTruthy();
    });

    it('should not show pagination when no dogs', () => {
      dogsSubject.next([]);
      totalSubject.next(0);
      fixture.detectChanges();
      
      const paginator = fixture.nativeElement.querySelector('p-paginator');
      expect(paginator).toBeFalsy();
    });

    it('should display page size selector', () => {
      dogsSubject.next(mockDogs);
      totalSubject.next(50);
      fixture.detectChanges();
      
      const pageSelect = fixture.nativeElement.querySelector('p-select');
      expect(pageSelect).toBeTruthy();
    });

    it('should display filter button with loading state', () => {
      loadingSubject.next(true);
      fixture.detectChanges();
      
      const filterButton = fixture.nativeElement.querySelector('p-button[label="Filter results"]');
      expect(filterButton).toBeTruthy();
    });
  });

  describe('Integration with DogsService', () => {
    it('should update dogs when service emits new data', () => {
      const newDogs: Dog[] = [
        {
          id: '3',
          name: 'Charlie',
          breed: 'Beagle',
          gender: 'Male',
          badgeId: 'BADGE003',
          currentStatus: DogStatusEnum.retired,
          kennellingCharacteristic: 'Calm',
          birthDate: '1999-03-22',
          supplier: 'DEF Kennels',
          dateAcquired: '2020-05-10',
          createdAt: '2020-05-10',
          updatedAt: '2023-09-15',
          deleted: false,
          leavingDate: null,
          leavingReason: null
        }
      ];

      dogsSubject.next(newDogs);
      fixture.detectChanges();

      expect(component.dogs()).toEqual(newDogs);
      expect(component.dogsLength()).toBe(1);
    });

    it('should update pagination when service emits new values', () => {
      totalSubject.next(100);
      sizeSubject.next(20);
      pageSubject.next(3);
      fixture.detectChanges();

      expect(component.total()).toBe(100);
      expect(component.size()).toBe(20);
      expect(component.page()).toBe(3);
    });

    it('should update status counts when service emits new data', () => {
      const newCounts = {
        active: 15,
        training: 8,
        retired: 5
      };

      statusCountsSubject.next(newCounts);
      fixture.detectChanges();

      expect(component.statusCounts()).toEqual(newCounts);
    });
  });
});