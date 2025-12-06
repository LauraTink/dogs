import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { DogsService } from './dogs.service';
import { ApiConfigService } from './api-config.service';
import { Dog } from '../models/dog.model';
import { DogStatusEnum } from '@core/models';

describe('DogsService', () => {
  let service: DogsService;
  let httpMock: HttpTestingController;

  const mockApiUrl = 'https://api.test.com/dogs';
  const apiConfigSpy = jasmine.createSpyObj('ApiConfigService', ['getDogsUrl']);

  const mockDogs: Dog[] = [
    { id: '1', name: 'Hazel', currentStatus: 'In Service', breed: 'Lab' } as Dog,
    { id: '2', name: 'Bella', currentStatus: 'In Training', breed: 'Poodle' } as Dog,
    { id: '3', name: 'Maple', currentStatus: 'Retired', breed: 'GSD' } as Dog
  ];

  beforeEach(() => {
    apiConfigSpy.getDogsUrl.and.returnValue(mockApiUrl);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DogsService,
        { provide: ApiConfigService, useValue: apiConfigSpy }
      ]
    });

    service = TestBed.inject(DogsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadDogs()', () => {
    it('should fetch dogs, update observables, and update signals', () => {
      service.loadDogs();

      const req = httpMock.expectOne(req => req.url === `${mockApiUrl}/`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('page')).toBe('1');
      expect(req.request.params.get('size')).toBe('10');

      const mockResponse = { data: mockDogs, total: 50 };
      req.flush(mockResponse);

      service.dogs$.subscribe(dogs => {
        expect(dogs.length).toBe(3);
        expect(dogs).toEqual(mockDogs);
      });

      service.total$.subscribe(total => {
        expect(total).toBe(50);
      });

      service.loading$.subscribe(loading => {
        expect(loading).toBeFalse();
      });

      expect(service.dogsSignal()).toEqual(mockDogs);
    });

    it('should handle parameters (page, size, filters)', () => {
      service.setPage(2);
      const req1 = httpMock.expectOne(`${mockApiUrl}/?page=2&size=10&includeDeleted=false`);

      req1.flush({ data: [], total: 0 });
      const filter = { name: 'Bella' };

      service.setFilter(filter);
      const req2 = httpMock.expectOne(req => 
        req.url === `${mockApiUrl}/` && 
        req.params.get('page') === '1' &&
        req.params.get('filter') === JSON.stringify(filter)
      );

      req2.flush({ data: [], total: 0 });
    });

    it('should handle errors and update error$', () => {
      service.loadDogs();

      const req = httpMock.expectOne(`${mockApiUrl}/?page=1&size=10&includeDeleted=false`);
      const mockError = new ErrorEvent('Network error', { message: 'Server down' });

      req.error(mockError);
      service.error$.subscribe(err => {
        expect(err).toContain('Http failure response'); 
      });
      service.loading$.subscribe(loading => {
        expect(loading).toBeFalse();
      });
    });
  });

  describe('Operations', () => {
    it('should get a single dog', () => {
      const dogId = '123';
      service.getDog(dogId).subscribe(dog => {
        expect(dog).toEqual(mockDogs[0]);
      });
      const req = httpMock.expectOne(`${mockApiUrl}/${dogId}/`);

      expect(req.request.method).toBe('GET');
      req.flush(mockDogs[0]);
    });

    it('should create a dog', () => {
      const newDog = { name: 'Buddy' } as Dog;
      
      service.createDog(newDog).subscribe(response => {
        expect(response.name).toBe('Buddy');
      });
      const req = httpMock.expectOne(`${mockApiUrl}/`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newDog);
      req.flush({ ...newDog, id: '123' });
    });

    it('should update a dog', () => {
      const updateData = { name: 'Hazel Updated' };

      service.updateDog('1', updateData).subscribe(res => {
        expect(res.name).toBe('Hazel Updated');
      });
      const req = httpMock.expectOne(`${mockApiUrl}/1/`);

      expect(req.request.method).toBe('PUT');
      req.flush({ ...mockDogs[0], ...updateData });
    });

    it('should delete a dog', () => {
      service.deleteDog('1').subscribe();

      const req = httpMock.expectOne(`${mockApiUrl}/1/`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('State Management', () => {
    it('should add dog to list locally without HTTP call', () => {
      service.loadDogs();
      httpMock.expectOne(() => true).flush({ data: [mockDogs[0]], total: 1 });
      const newDog = { id: '99', name: 'New Dog' } as Dog;

      service.addDogToList(newDog);
      service.dogs$.subscribe(dogs => {
        expect(dogs.length).toBe(2);
        expect(dogs[0]).toEqual(newDog);
      });
      expect(service.dogsSignal().length).toBe(2);
    });

    it('should update dog in list locally', () => {
      service.loadDogs();
      httpMock.expectOne(() => true).flush({ data: mockDogs, total: 3 });
      const updatedDog = { ...mockDogs[0], name: 'Maple' };

      service.updateDogInList(updatedDog);
      expect(service.dogsSignal()[0].name).toBe('Maple');
      expect(service.dogsSignal()[1].name).toBe('Bella');
    });

    it('should remove dog from list locally', () => {
      service.loadDogs();
      httpMock.expectOne(() => true).flush({ data: mockDogs, total: 3 });
      service.removeDogFromList('1');
      const currentDogs = service.dogsSignal();

      expect(currentDogs.length).toBe(2);
      expect(currentDogs.find(d => d.id === '1')).toBeUndefined();
      
      service.total$.subscribe(val => expect(val).toBe(2));
    });
  });

  describe('Status Counts', () => {
    it('should correctly calculate status counts', (done) => {
      const statusData: Dog[] = [
        { id: '1', currentStatus: DogStatusEnum.in_service } as Dog,
        { id: '2', currentStatus: DogStatusEnum.in_service } as Dog,
        { id: '3', currentStatus: DogStatusEnum.in_training } as Dog,
        { id: '4', currentStatus: DogStatusEnum.retired } as Dog,
        { id: '5', currentStatus: DogStatusEnum.left } as Dog,
      ];

      service.loadDogs();
      const req = httpMock.expectOne(() => true);
      req.flush({ data: statusData, total: 5 });
      service.statusCounts$.subscribe(counts => {
        expect(counts.inService).toBe(2);
        expect(counts.inTraining).toBe(1);
        expect(counts.retired).toBe(1);
        expect(counts.left).toBe(1);
        done();
      });
    });

    it('should default to zero counts if list is empty', (done) => {
      service.loadDogs();
      httpMock.expectOne(() => true).flush({ data: [], total: 0 });
      service.statusCounts$.subscribe(counts => {
        expect(counts.inService).toBe(0);
        expect(counts.inTraining).toBe(0);
        expect(counts.retired).toBe(0);
        done();
      });
    });
  });
});