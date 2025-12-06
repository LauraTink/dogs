import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { DogFilterToolbarComponent } from './dog-filter-toolbar.component';
import { DogFilter, DogStatusCount } from '@core/models';

describe('DogFilterToolbarComponent', () => {
  let component: DogFilterToolbarComponent;
  let fixture: ComponentFixture<DogFilterToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DogFilterToolbarComponent, FormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(DogFilterToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize with empty filter values', () => {
      expect(component.nameFilter).toBe('');
      expect(component.breedFilter).toBe('');
      expect(component.supplierFilter).toBe('');
    });

    it('should initialize includeDeleted as false', () => {
      expect(component.includeDeleted).toBe(false);
    });

    it('should have default input values', () => {
      expect(component.showStatusCounts()).toBe(false);
      expect(component.showLiveControls()).toBe(false);
      expect(component.isLiveMode()).toBe(false);
      expect(component.statusCounts()).toBe(null);
    });
  });

  describe('onFilterChange', () => {
    it('should emit empty filter object when all filters are empty', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = '';
      component.breedFilter = '';
      component.supplierFilter = '';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({});
    });

    it('should emit filter with name only when name is provided', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = 'Buddy';
      component.breedFilter = '';
      component.supplierFilter = '';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({ name: 'Buddy' });
    });

    it('should emit filter with breed only when breed is provided', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = '';
      component.breedFilter = 'Cockapoo';
      component.supplierFilter = '';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({ breed: 'Cockapoo' });
    });

    it('should emit filter with supplier only when supplier is provided', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = '';
      component.breedFilter = '';
      component.supplierFilter = 'Greenwood Kennels';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({ supplier: 'Greenwood Kennels' });
    });

    it('should emit filter with all fields when all are provided', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = 'Buddy';
      component.breedFilter = 'Springador';
      component.supplierFilter = 'Greenwood Kennels';
      component.onFilterChange();

      const expectedFilter: DogFilter = {
        name: 'Buddy',
        breed: 'Springador',
        supplier: 'Greenwood Kennels'
      };

      expect(component.filterChange.emit).toHaveBeenCalledWith(expectedFilter);
    });

    it('should emit filter with multiple fields when some are provided', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = 'Buddy';
      component.breedFilter = '';
      component.supplierFilter = 'Greenwood Kennels';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({
        name: 'Buddy',
        supplier: 'Greenwood Kennels'
      });
    });

    it('should trim whitespace from filter values', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = '  Buddy  ';
      component.breedFilter = '  Springador  ';
      component.supplierFilter = '  Greenwood Kennels  ';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({
        name: 'Buddy',
        breed: 'Springador',
        supplier: 'Greenwood Kennels'
      });
    });

    it('should not include fields with only whitespace', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = '   ';
      component.breedFilter = 'Labrador';
      component.supplierFilter = '   ';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledWith({ breed: 'Labrador' });
    });
  });

  describe('onIncludeDeletedChange', () => {
    it('should emit true when includeDeleted is true', () => {
      spyOn(component.includeDeletedChange, 'emit');
      
      component.includeDeleted = true;
      component.onIncludeDeletedChange();

      expect(component.includeDeletedChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit false when includeDeleted is false', () => {
      spyOn(component.includeDeletedChange, 'emit');
      
      component.includeDeleted = false;
      component.onIncludeDeletedChange();

      expect(component.includeDeletedChange.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('clearFilters', () => {
    it('should reset all filter values to empty strings', () => {
      component.nameFilter = 'Maple';
      component.breedFilter = 'Cavapoo';
      component.supplierFilter = 'Greenwood Kennels';
      
      component.clearFilters();

      expect(component.nameFilter).toBe('');
      expect(component.breedFilter).toBe('');
      expect(component.supplierFilter).toBe('');
    });

    it('should reset includeDeleted to false', () => {
      component.includeDeleted = true;
      
      component.clearFilters();

      expect(component.includeDeleted).toBe(false);
    });

    it('should emit empty filter object', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = 'Maple';
      component.breedFilter = 'Cavapoo';
      component.clearFilters();

      expect(component.filterChange.emit).toHaveBeenCalledWith({});
    });

    it('should emit false for includeDeletedChange', () => {
      spyOn(component.includeDeletedChange, 'emit');
      
      component.includeDeleted = true;
      component.clearFilters();

      expect(component.includeDeletedChange.emit).toHaveBeenCalledWith(false);
    });

    it('should emit both filterChange and includeDeletedChange', () => {
      spyOn(component.filterChange, 'emit');
      spyOn(component.includeDeletedChange, 'emit');
      
      component.clearFilters();

      expect(component.filterChange.emit).toHaveBeenCalled();
      expect(component.includeDeletedChange.emit).toHaveBeenCalled();
    });
  });

  describe('Input Properties', () => {
    it('should accept showStatusCounts input', () => {
      fixture.componentRef.setInput('showStatusCounts', true);
      fixture.detectChanges();
      
      expect(component.showStatusCounts()).toBe(true);
    });

    it('should accept showLiveControls input', () => {
      fixture.componentRef.setInput('showLiveControls', true);
      fixture.detectChanges();
      
      expect(component.showLiveControls()).toBe(true);
    });

    it('should accept isLiveMode input', () => {
      fixture.componentRef.setInput('isLiveMode', true);
      fixture.detectChanges();
      
      expect(component.isLiveMode()).toBe(true);
    });

    it('should accept statusCounts input', () => {
      const mockStatusCounts: DogStatusCount = {
        inService: 10,
        inTraining: 5,
        retired: 3,
        left: 2
      };

      fixture.componentRef.setInput('statusCounts', mockStatusCounts);
      fixture.detectChanges();
      
      expect(component.statusCounts()).toEqual(mockStatusCounts);
    });
  });

  describe('Output Events', () => {
    it('should have filterChange output', () => {
      expect(component.filterChange).toBeDefined();
    });

    it('should have includeDeletedChange output', () => {
      expect(component.includeDeletedChange).toBeDefined();
    });

    it('should have onToggleLive output', () => {
      expect(component.onToggleLive).toBeDefined();
    });
  });

  describe('Template Rendering', () => {
    it('should render name filter input', () => {
      const nameInput = fixture.nativeElement.querySelector('#nameFilter');
      expect(nameInput).toBeTruthy();
    });

    it('should render breed filter input', () => {
      const breedInput = fixture.nativeElement.querySelector('#breedFilter');
      expect(breedInput).toBeTruthy();
    });

    it('should render supplier filter input', () => {
      const supplierInput = fixture.nativeElement.querySelector('#supplierFilter');
      expect(supplierInput).toBeTruthy();
    });

    it('should render include deleted toggle', () => {
      const toggle = fixture.nativeElement.querySelector('p-toggleButton');
      expect(toggle).toBeTruthy();
    });

    it('should render clear button', () => {
      const clearButton = fixture.nativeElement.querySelector('p-button[label="Clear"]');
      expect(clearButton).toBeTruthy();
    });

    it('should show status counts when showStatusCounts is true', () => {
      const mockStatusCounts: DogStatusCount = {
        inService: 10,
        inTraining: 5,
        retired: 3,
        left: 2
      };

      fixture.componentRef.setInput('showStatusCounts', true);
      fixture.componentRef.setInput('statusCounts', mockStatusCounts);
      fixture.detectChanges();

      const statusCountsSection = fixture.nativeElement.querySelector('.status-counts');
      expect(statusCountsSection).toBeTruthy();
    });

    it('should hide status counts when showStatusCounts is false', () => {
      fixture.componentRef.setInput('showStatusCounts', false);
      fixture.detectChanges();

      const statusCountsSection = fixture.nativeElement.querySelector('.status-counts');
      expect(statusCountsSection).toBeFalsy();
    });

    it('should display correct status count values', () => {
      const mockStatusCounts: DogStatusCount = {
        inService: 10,
        inTraining: 5,
        retired: 3,
        left: 2
      };

      fixture.componentRef.setInput('showStatusCounts', true);
      fixture.componentRef.setInput('statusCounts', mockStatusCounts);
      fixture.detectChanges();

      const statusTags = fixture.nativeElement.querySelectorAll('.status-counts p-tag');
      expect(statusTags.length).toBe(4);
    });

    it('should show live controls when showLiveControls is true', () => {
      fixture.componentRef.setInput('showLiveControls', true);
      fixture.detectChanges();

      const liveControls = fixture.nativeElement.querySelector('.live-controls');
      expect(liveControls).toBeTruthy();
    });

    it('should hide live controls when showLiveControls is false', () => {
      fixture.componentRef.setInput('showLiveControls', false);
      fixture.detectChanges();

      const liveControls = fixture.nativeElement.querySelector('.live-controls');
      expect(liveControls).toBeFalsy();
    });

    it('should display "Stop Live" button when isLiveMode is true', () => {
      fixture.componentRef.setInput('showLiveControls', true);
      fixture.componentRef.setInput('isLiveMode', true);
      fixture.detectChanges();

      const liveButton = fixture.nativeElement.querySelector('.live-controls p-button');
      expect(liveButton).toBeTruthy();
    });

    it('should display "Start Live" button when isLiveMode is false', () => {
      fixture.componentRef.setInput('showLiveControls', true);
      fixture.componentRef.setInput('isLiveMode', false);
      fixture.detectChanges();

      const liveButton = fixture.nativeElement.querySelector('.live-controls p-button');
      expect(liveButton).toBeTruthy();
    });

    it('should handle null statusCounts gracefully', () => {
      fixture.componentRef.setInput('showStatusCounts', true);
      fixture.componentRef.setInput('statusCounts', null);
      fixture.detectChanges();

      const statusCountsSection = fixture.nativeElement.querySelector('.status-counts');
      expect(statusCountsSection).toBeTruthy();
    });
  });

  describe('User Interactions', () => {
    it('should call onFilterChange when name input changes', () => {
      spyOn(component, 'onFilterChange');
      
      const nameInput: HTMLInputElement = fixture.nativeElement.querySelector('#nameFilter');
      nameInput.value = 'Buddy';
      nameInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component.onFilterChange).toHaveBeenCalled();
    });

    it('should call onFilterChange when breed input changes', () => {
      spyOn(component, 'onFilterChange');
      
      const breedInput: HTMLInputElement = fixture.nativeElement.querySelector('#breedFilter');
      breedInput.value = 'Labrador';
      breedInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component.onFilterChange).toHaveBeenCalled();
    });

    it('should call onFilterChange when supplier input changes', () => {
      spyOn(component, 'onFilterChange');
      
      const supplierInput: HTMLInputElement = fixture.nativeElement.querySelector('#supplierFilter');
      supplierInput.value = 'Greenwood Kennels';
      supplierInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component.onFilterChange).toHaveBeenCalled();
    });

    it('should call clearFilters when clear button is clicked', () => {
      spyOn(component, 'clearFilters');
      
      const clearButton = fixture.debugElement.query(By.css('p-button[label="Clear"]'));
      clearButton.triggerEventHandler('onClick', null);

      expect(component.clearFilters).toHaveBeenCalled();
    });

    it('should emit onToggleLive when live button is clicked', () => {
      spyOn(component.onToggleLive, 'emit');
      
      fixture.componentRef.setInput('showLiveControls', true);
      fixture.detectChanges();

      const liveButton = fixture.debugElement.query(By.css('.live-controls p-button'));
      liveButton.triggerEventHandler('onClick', null);

      expect(component.onToggleLive.emit).toHaveBeenCalled();
    });
  });

  describe('Integration Tests', () => {
    it('should properly update filters and emit events on multiple changes', () => {
      spyOn(component.filterChange, 'emit');
      
      component.nameFilter = 'Buddy';
      component.onFilterChange();
      
      component.breedFilter = 'Labrador';
      component.onFilterChange();
      
      component.supplierFilter = 'Greenwood Kennels';
      component.onFilterChange();

      expect(component.filterChange.emit).toHaveBeenCalledTimes(3);
      expect(component.filterChange.emit).toHaveBeenCalledWith({
        name: 'Buddy',
        breed: 'Labrador',
        supplier: 'Greenwood Kennels'
      });
    });

    it('should clear all filters and emit correct events', () => {
      spyOn(component.filterChange, 'emit');
      spyOn(component.includeDeletedChange, 'emit');
      
      component.nameFilter = 'Buddy';
      component.breedFilter = 'Labrador';
      component.includeDeleted = true;
      
      component.clearFilters();

      expect(component.nameFilter).toBe('');
      expect(component.breedFilter).toBe('');
      expect(component.includeDeleted).toBe(false);
      expect(component.filterChange.emit).toHaveBeenCalledWith({});
      expect(component.includeDeletedChange.emit).toHaveBeenCalledWith(false);
    });
  });
});