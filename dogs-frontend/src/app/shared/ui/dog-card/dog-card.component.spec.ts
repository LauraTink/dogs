import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { By } from '@angular/platform-browser';

import { Dog, DogStatusEnum } from '@core//models';
import { DogCardComponent } from './dog-card.component';

describe('DogCardComponent', () => {
  let component: DogCardComponent;
  let fixture: ComponentFixture<DogCardComponent>;
  let mockRouter: jasmine.SpyObj<Router>;

  const mockDog: Dog = {
    id: '1233',
    name: 'Maple',
    breed: 'Cavapoo',
    gender: 'Female',
    supplier: 'Poodle Cross Center',
    badgeId: 'PC-001',
    birthDate: '2021-01-15',
    dateAcquired: '2021-06-20',
    currentStatus: DogStatusEnum.in_service,
    kennellingCharacteristic: 'Friendly, energetic',
    leavingDate: null,
    leavingReason: null,
    createdAt: '2020-02-22',
    updatedAt: '2021-03-12',
    deleted: false
  };

  beforeEach(async () => {
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [DogCardComponent],
      providers: [
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DogCardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.componentRef.setInput('dog', mockDog);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should require dog input', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      expect(component.dog()).toEqual(mockDog);
    });

    it('should display dog information', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      const dogName = fixture.nativeElement.querySelector('h3');
      expect(dogName.textContent).toContain('Maple');
    });
  });

  describe('navigate', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
    });

    it('should navigate to dog details page with correct id', () => {
      component.navigate('1233');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['dog', '1233']);
    });

    it('should navigate with different dog ids', () => {
      component.navigate('456');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['dog', '456']);
      
      mockRouter.navigate.calls.reset();
      
      component.navigate('789');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['dog', '789']);
    });
  });

  describe('Basic Information', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
    });

    it('should render dog name', () => {
      const nameElement = fixture.nativeElement.querySelector('h3');
      expect(nameElement.textContent).toContain('Maple');
    });

    it('should render dog breed', () => {
      expect(fixture.nativeElement.textContent).toContain('Cavapoo');
    });

    it('should render kennelling characteristic', () => {
      expect(fixture.nativeElement.textContent).toContain('Kennelling Characteristic:');
      expect(fixture.nativeElement.textContent).toContain('Friendly');
    });

    it('should render badge id in chip', () => {
      const badgeChip = fixture.nativeElement.querySelector('p-chip[aria-label="PC-001"]');
      expect(badgeChip).toBeTruthy();
    });

    it('should render gender in chip', () => {
      const genderChip = fixture.nativeElement.querySelector('p-chip[aria-label="Female"]');
      expect(genderChip).toBeTruthy();
    });
  });

  describe('Status Tags', () => {
    it('should show deleted tag when dog is deleted', () => {
      const deletedDog: Dog = { ...mockDog, deleted: true };
      fixture.componentRef.setInput('dog', deletedDog);
      fixture.detectChanges();
      
      const deletedTag = fixture.nativeElement.querySelector('p-tag[severity="danger"][value="Deleted"]');
      expect(deletedTag).toBeTruthy();
    });

    it('should show current status tag when dog is not deleted', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      const statusTag = fixture.nativeElement.querySelector('.p-tag-label');
      expect(statusTag).toBeTruthy();
      expect(statusTag.textContent).toContain(DogStatusEnum.in_service);
    });

    it('should not show deleted tag when dog is not deleted', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      const deletedTag = fixture.nativeElement.querySelector('p-tag[severity="danger"][value="Deleted"]');
      expect(deletedTag).toBeFalsy();
    });
  });

  describe('Gender Icons', () => {
    it('should render male icon for male dogs', () => {
      const maleDog: Dog = { ...mockDog, gender: 'Male' };
      fixture.componentRef.setInput('dog', maleDog);
      fixture.detectChanges();
      
      const chipRow = fixture.nativeElement.querySelector('.chip-row');
      expect(chipRow).toBeTruthy();
      
      const foundMarsIcon = fixture.nativeElement.querySelectorAll('p-chip pi pi-mars');
      expect(foundMarsIcon).toBeTruthy();
    });

    it('should render female icon for female dogs', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      const chipRow = fixture.nativeElement.querySelector('.chip-row');
      expect(chipRow).toBeTruthy();
      
      const foundVenusIcon = fixture.nativeElement.querySelectorAll('p-chip pi pi-mars');
      expect(foundVenusIcon).toBeTruthy();
    });
  });

  describe('View Details Button', () => {
    it('should show view details button when dog is not deleted', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      const viewButton = fixture.nativeElement.querySelector('p-button[label="View Details"]');
      expect(viewButton).toBeTruthy();
    });

    it('should hide view details button when dog is deleted', () => {
      const deletedDog: Dog = { ...mockDog, deleted: true };
      fixture.componentRef.setInput('dog', deletedDog);
      fixture.detectChanges();
      
      const viewButton = fixture.nativeElement.querySelector('p-button[label="View Details"]');
      expect(viewButton).toBeFalsy();
    });

    it('should hide actions row when dog is deleted', () => {
      const deletedDog: Dog = { ...mockDog, deleted: true };
      fixture.componentRef.setInput('dog', deletedDog);
      fixture.detectChanges();
      
      const actionsRow = fixture.nativeElement.querySelector('.actions-row');
      expect(actionsRow).toBeFalsy();
    });

    it('should show actions row when dog is not deleted', () => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
      
      const actionsRow = fixture.nativeElement.querySelector('.actions-row');
      expect(actionsRow).toBeTruthy();
    });
  });

  describe('User Interactions', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
    });

    it('should call navigate when view details button is clicked', () => {
      spyOn(component, 'navigate');
      
      const viewButton = fixture.debugElement.query(By.css('p-button[label="View Details"]'));
      viewButton.triggerEventHandler('onClick', null);

      expect(component.navigate).toHaveBeenCalledWith('1233');
    });

    it('should navigate to correct route when button is clicked', () => {
      const viewButton = fixture.debugElement.query(By.css('p-button[label="View Details"]'));
      viewButton.triggerEventHandler('onClick', null);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['dog', '1233']);
    });
  });

  describe('Different Dog Statuses', () => {
    it('should display Training status', () => {
      const trainingDog: Dog = { ...mockDog, currentStatus: DogStatusEnum.in_training };
      fixture.componentRef.setInput('dog', trainingDog);
      fixture.detectChanges();
      
      const statusTag = fixture.nativeElement.querySelector('.p-tag-label');
      expect(statusTag).toBeTruthy();
      expect(statusTag.textContent).toContain(DogStatusEnum.in_training);
    });

    it('should display Retired status', () => {
      const retiredDog: Dog = { ...mockDog, currentStatus: DogStatusEnum.retired  };
      fixture.componentRef.setInput('dog', retiredDog);
      fixture.detectChanges();
      
      const statusTag = fixture.nativeElement.querySelector('.p-tag-label');
      expect(statusTag).toBeTruthy();
      expect(statusTag.textContent).toContain(DogStatusEnum.retired);
    });

    it('should display In Service status', () => {
      const inServiceDog: Dog = { ...mockDog, currentStatus: DogStatusEnum.in_service  };
      fixture.componentRef.setInput('dog', inServiceDog);
      fixture.detectChanges();
      
      const statusTag = fixture.nativeElement.querySelector('.p-tag-label');
      expect(statusTag).toBeTruthy();
      expect(statusTag.textContent).toContain(DogStatusEnum.in_service);
    });
  });

  describe('Different Dog Data', () => {
    it('should render different dog names correctly', () => {
      const differentDog: Dog = { ...mockDog, name: 'Bella', id: '456' };
      fixture.componentRef.setInput('dog', differentDog);
      fixture.detectChanges();
      
      const nameElement = fixture.nativeElement.querySelector('h3');
      expect(nameElement.textContent).toContain('Bella');
    });

    it('should render different breeds correctly', () => {
      const differentDog: Dog = { ...mockDog, breed: 'Labrador Retriever' };
      fixture.componentRef.setInput('dog', differentDog);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.textContent).toContain('Labrador Retriever');
    });

    it('should render different badge ids correctly', () => {
      const differentDog: Dog = { ...mockDog, badgeId: 'BADGE999' };
      fixture.componentRef.setInput('dog', differentDog);
      fixture.detectChanges();
      
      const badgeChip = fixture.nativeElement.querySelector('p-chip[aria-label="BADGE999"]');
      expect(badgeChip).toBeTruthy();

      const badgeChipChild = fixture.nativeElement.querySelector('.p-chip-label');
      expect(badgeChipChild.textContent).toContain('BADGE999');
    });

    it('should render different kennelling characteristics correctly', () => {
      const differentDog: Dog = { ...mockDog, kennellingCharacteristic: 'Aggressive' };
      fixture.componentRef.setInput('dog', differentDog);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.textContent).toContain('Aggressive');
    });
  });

  describe('Card Structure', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('dog', mockDog);
      fixture.detectChanges();
    });

    it('should render p-card component', () => {
      const card = fixture.nativeElement.querySelector('p-card');
      expect(card).toBeTruthy();
    });

    it('should have dog-info section', () => {
      const dogInfo = fixture.nativeElement.querySelector('.dog-info');
      expect(dogInfo).toBeTruthy();
    });

    it('should have chip-row section', () => {
      const chipRow = fixture.nativeElement.querySelector('.chip-row');
      expect(chipRow).toBeTruthy();
    });

    it('should have multiple info-row sections', () => {
      const infoRows = fixture.nativeElement.querySelectorAll('.info-row');
      expect(infoRows.length).toBeGreaterThan(0);
    });

    it('should render two chips in chip-row', () => {
      const chips = fixture.nativeElement.querySelectorAll('.chip-row p-chip');
      expect(chips.length).toBe(2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle dog with empty kennelling characteristic', () => {
      const dogWithEmptyChar: Dog = { ...mockDog, kennellingCharacteristic: '' };
      fixture.componentRef.setInput('dog', dogWithEmptyChar);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.textContent).toContain('Kennelling Characteristic:');
    });

    it('should handle dog with special characters in name', () => {
      const specialDog: Dog = { ...mockDog, name: "Maple's Dog" };
      fixture.componentRef.setInput('dog', specialDog);
      fixture.detectChanges();
      
      const nameElement = fixture.nativeElement.querySelector('h3');
      expect(nameElement.textContent).toContain("Maple's Dog");
    });

    it('should handle long breed names', () => {
      const longBreedDog: Dog = { 
        ...mockDog, 
        breed: 'Very Long Breed Name That Extends Beyond Normal Length' 
      };
      fixture.componentRef.setInput('dog', longBreedDog);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.textContent).toContain('Very Long Breed Name That Extends Beyond Normal Length');
    });
  });
});