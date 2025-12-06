import { DogGender } from "./dog-gender.model";
import { LeavingReason } from "./dog-leaving-reason.model";
import { DogStatus } from "./dog-status.model";

export interface Dog {
  id: string;
  name: string;
  breed: string;
  supplier: string;
  badgeId: string;
  gender: DogGender;
  birthDate: string;
  dateAcquired: string;
  currentStatus: DogStatus;
  leavingDate?: string | null;
  leavingReason?: LeavingReason | null;
  kennellingCharacteristic?: string | null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}




