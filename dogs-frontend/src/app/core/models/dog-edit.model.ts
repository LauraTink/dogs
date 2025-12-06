import { FormControl } from "@angular/forms";

import { DogStatus } from "./dog-status.model";
import { LeavingReason } from "./dog-leaving-reason.model";

export interface DogEdit {
  name: FormControl<string | null>;
  breed: FormControl<string | null>;
  supplier: FormControl<string | null>;
  badgeId: FormControl<string | null>;
  gender: FormControl<string | null>;
  birthDate: FormControl<Date | null>;
  dateAcquired: FormControl<Date | null>;
  currentStatus: FormControl<DogStatus | null>;
  kennellingCharacteristic?: FormControl<string | null>;
  leavingDate?: FormControl<Date | null>;
  leavingReason?: FormControl<LeavingReason | null>;
}