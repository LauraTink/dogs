export type DogStatus = 'In Training' | 'In Service' | 'Retired' | 'Left';

export enum DogStatusEnum {
  in_training = 'In Training',
  in_service = 'In Service',
  retired = 'Retired',
  left = 'Left'
}

export interface DogStatusCount {
  inService: number; 
  inTraining: number; 
  retired: number; 
  left: number;
}