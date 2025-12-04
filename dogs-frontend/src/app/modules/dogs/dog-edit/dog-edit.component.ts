import { Component, computed, DestroyRef, effect, inject, LOCALE_ID, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule, formatDate } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { catchError, of } from 'rxjs';

import { InputGroupModule } from 'primeng/inputgroup';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { FloatLabelModule } from 'primeng/floatlabel';
import { DatePickerModule } from 'primeng/datepicker';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageService } from 'primeng/api';
import { MessageModule } from 'primeng/message';
import { TooltipModule } from 'primeng/tooltip';

import { DogsService } from '../../../core/services/dogs.service';
import { Dog, DogEdit, DogStatus, LeavingReason } from '../../../core/models/dog.model';
import { LoadingComponent } from '../../../shared/ui/loading.component';

@Component({
  selector: 'app-dog-edit',
  standalone: true,
  imports: [
    CommonModule,
    PanelModule,
    ButtonModule,
    ProgressSpinnerModule,
    ToastModule,
    TagModule,
    FormsModule,
    ReactiveFormsModule,
    InputGroupModule,
    InputTextModule,
    SelectModule,
    FloatLabelModule,
    DatePickerModule,
    IftaLabelModule,
    MessageModule,
    TooltipModule,
    LoadingComponent
  ],
  providers: [MessageService],
  template: `
    <div class="dog-edit-container">
      <!-- Loading Spinner -->
      @if (loading()) {
        <app-loading></app-loading>
      }

      <!-- Error Message -->
      @if (error() && !loading()) {
        <p-message 
          severity="error" 
          [closable]="true"
          (onClose)="clearError()"
        >{{ error() || '' }}</p-message>
      }

      @if (!loading() && !error()) {
        <!-- Add dog details -->
        @if(dog(); as dog) {
          <p-panel header="Edit dog details">
            <div class="dog-details">
              <form [formGroup]="editDogForm" (ngSubmit)="onSubmit()">
                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <input pInputText id="name" formControlName="name"  />
                      <label for="name">Name</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <input pInputText id="breed" formControlName="breed"  />
                      <label for="breed">Breed</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <input pInputText id="supplier" formControlName="supplier"  />
                      <label for="supplier">Supplier</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <input pInputText id="badgeId" formControlName="badgeId"  />
                      <label for="badgeId">Badge ID</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <p-select id="gender" formControlName="gender" [options]="dogGenderOptions" />
                      <label for="gender">Gender</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row date">
                  <p-iftalabel>
                    <p-datepicker formControlName="birthDate" inputId="birthDate" showIcon iconDisplay="input" />
                    <label for="birthDate">Birth date</label>
                  </p-iftalabel>
                  
                  <p-iftalabel>
                    <p-datepicker formControlName="dateAcquired" inputId="dateAcquired" showIcon iconDisplay="input" />
                    <label for="dateAcquired">Date acquired</label>
                  </p-iftalabel>
                </div>

                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <p-select id="currentStatus" formControlName="currentStatus" [options]="dogStatusOptions" />
                      <label for="currentStatus">Current status</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row">
                  <p-inputgroup>
                    <p-floatlabel>
                      <input pInputText id="kennellingCharacteristic" formControlName="kennellingCharacteristic"  />
                      <label for="kennellingCharacteristic">Kennelling characteristic</label>
                    </p-floatlabel>
                  </p-inputgroup>
                </div>

                <div class="input-row date">
                  <p-iftalabel>
                    <p-datepicker formControlName="leavingDate" inputId="leavingDate" showIcon iconDisplay="input" [invalid]="editDogForm.get('leavingDate')?.hasError('required')" />
                    <label for="leavingDate">Leaving date</label>
                  </p-iftalabel>
                  
                  <p-button 
                    icon="pi pi-times-circle" 
                    aria-label="Remove date" 
                    severity="secondary" 
                    pTooltip="Clear select date" 
                    [disabled]="editDogForm.get('leavingDate')?.untouched && !editDogForm.get('leavingDate')?.value" 
                    (onClick)="resetDate()" />

                  @if (editDogForm.get('leavingDate')?.hasError('required')) {
                    <p-message severity="error">Leaving date is requred when status is set to "Left"</p-message>
                  }
                </div>

                @if(showLeavingReason()) {
                  <div class="input-row">
                    <p-inputgroup>
                      <p-floatlabel>
                        <p-select id="leavingReason" formControlName="leavingReason" [options]="dogLeavingOptions" [invalid]="editDogForm.get('leavingReason')?.hasError('required')" />
                        <label for="leavingReason">Leaving reason</label>
                      </p-floatlabel>
                    </p-inputgroup>

                    @if (editDogForm.get('leavingReason')?.hasError('required')) {
                      <p-message severity="error">Leaving reason is requred when entering a leaving date</p-message>
                    }
                  </div>
                }
                
                <div class="actions-row">
                  <p-button severity="secondary" label="Cancel" (onClick)="navigateBack()"/>
                  <button pButton type="submit" [disabled]="editDogForm.invalid && editDogForm.untouched"><span pButtonLabel>Submit</span></button>
                </div>
              </form>
            </div>
          </p-panel>
          <p-toast />
        }
      }
    </div>
  `,
  styles: [`
    .dog-edit-container {
      padding: 1rem;
      max-width: 600px;
      margin: 0 auto;
    }

    .input-row {
      display: flex;
      flex-direction: column;
      align-items: start;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 2rem;

      &.date {
        margin-top: 0.8rem;
        flex-direction: row;
      }
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      gap: 1rem;
    }

    .actions-row {
      margin-top: 2rem;
      margin-bottom: 0.8rem;
      flex-direction: row;
      display: flex;
      gap: 1rem;
    }
  `]
})
export class DogEditComponent {
  private locale = inject(LOCALE_ID);
  private destroyRef = inject<DestroyRef>(DestroyRef);
  private activatedRoute = inject<ActivatedRoute>(ActivatedRoute);
  private router = inject<Router>(Router);
  private dogsService = inject<DogsService>(DogsService);
  private messageService = inject<MessageService>(MessageService);

  private paramMap: Signal<ParamMap | undefined> = toSignal(this.activatedRoute.paramMap);
  private dogId = computed(() => this.paramMap()?.get('id') ?? ''); // TODO: Might be null
  
  dog = toSignal<Dog>(this.dogsService.getDog(this.dogId()));

  loading = toSignal<boolean>(this.dogsService.loading$);
  error = toSignal<string | null>(this.dogsService.error$);

  editDogForm = new FormGroup<DogEdit>({
    name: new FormControl('', Validators.required),
    breed: new FormControl('', Validators.required),
    supplier: new FormControl('', Validators.required),
    badgeId: new FormControl('', Validators.required),
    gender: new FormControl('', Validators.required),
    birthDate: new FormControl(null as Date | null, Validators.required),
    dateAcquired: new FormControl(null as Date | null, Validators.required),
    currentStatus: new FormControl(null as DogStatus | null, Validators.required),
    kennellingCharacteristic: new FormControl(''),
    leavingDate: new FormControl(null as Date | null),
  });

  leavingDateValueChange = toSignal(this.editDogForm.get('leavingDate')!.valueChanges, { 
    initialValue: this.editDogForm.get('leavingDate')!.value 
  });

  currentStatusValueChange = toSignal(this.editDogForm.get('currentStatus')!.valueChanges, { 
    initialValue: this.editDogForm.get('currentStatus')!.value 
  });

  showLeavingReason = computed(() => {
    if (this.leavingDateValueChange() === null) {
      this.removeLeavingReason();
      return false;
    } else {
      this.addLeavingReason();
      return true;
    }
  });

  // TODO: convert to enums
  dogGenderOptions = [
    'Male',
    'Female'
  ];
  dogLeavingOptions = [
    'Transferred',
    'Retired (Put Down)',
    'KIA',
    'Rejected',
    'Retired (Re-housed)',
    'Died'
  ];
  dogStatusOptions = [
    'In Training',
    'In Service',
    'Retired',
    'Left'
  ];
  
  constructor() {
    effect(() => {
      const dogData = this.dog();

      if (dogData) {
        this.editDogForm.patchValue(
          {
            name: dogData.name,
            breed: dogData.breed,
            supplier: dogData.supplier,
            badgeId: dogData.badgeId,
            gender: dogData.gender,
            birthDate: dogData.birthDate ? new Date(dogData.birthDate) : null,
            dateAcquired: dogData.dateAcquired ? new Date(dogData.dateAcquired) : null,
            currentStatus: dogData.currentStatus,
            kennellingCharacteristic: dogData.kennellingCharacteristic,
            leavingDate: null,
          }, 
          { emitEvent: false }
        );

        if (dogData.leavingDate) {
          this.editDogForm.patchValue(
          { 
            leavingDate: dogData.leavingDate ? new Date(dogData.leavingDate) : null
          });
        }

        if (dogData.leavingReason) {
          this.editDogForm.patchValue(
          { 
            leavingReason : dogData.leavingReason 
          }, 
          { emitEvent: false }
          );
        }
      }
    });

    effect(() => {
      const statusValueChange = this.currentStatusValueChange();
      const leavingDateControl = this.editDogForm.get('leavingDate'); 

      if (leavingDateControl) {
        if (statusValueChange === 'Left') {
          leavingDateControl.setValidators([Validators.required]);
        } else {
          leavingDateControl.clearValidators();
        }
        leavingDateControl.updateValueAndValidity({ emitEvent: false });
      }
    })
  }

  public onSubmit(): void {
    if (this.editDogForm.valid) {
      let formData = { 
        name: this.editDogForm.get('name')?.value ?? '',
        breed: this.editDogForm.get('breed')?.value ?? '',
        supplier: this.editDogForm.get('supplier')?.value ?? '',
        badgeId: this.editDogForm.get('badgeId')?.value ?? '',
        gender: this.editDogForm.get('gender')?.value ?? '',
        birthDate: this.dateFormatHelper(this.editDogForm.get('birthDate')?.value),
        dateAcquired: this.dateFormatHelper(this.editDogForm.get('dateAcquired')?.value),
        currentStatus: this.editDogForm.get('currentStatus')?.value ?? '',
        leavingDate: this.dateFormatHelper(this.editDogForm.get('leavingDate')?.value),
        kennellingCharacteristic: this.editDogForm.get('kennellingCharacteristic')?.value ?? ''
      } as Dog;

      if (this.editDogForm.get('leavingDate')?.valid) {
        formData = {...formData, leavingReason: this.editDogForm.get('leavingReason')?.value ?? null }
      }

      const sub = this.dogsService.updateDog(this.dog()!.id, formData)
        .pipe(catchError(() => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'An error occurred, failed to update dog details' });
          return of(null);
        }))
        .subscribe((result) => {
          if (result) {
            this.messageService.add({ severity: 'success', summary: 'Updated', detail: `You have successfully updated ${this.dog()?.name}` });
            this.dogsService.refresh();
            this.navigateBack();
          }
        });

      this.destroyRef.onDestroy(() => sub.unsubscribe());
    }
  }

  public resetDate(): void {
    this.editDogForm.get('leavingDate')?.reset();
    this.editDogForm.get('leavingReason')?.reset();
  }

  public clearError(): void {
    this.dogsService.clearError();
  }

  public navigateBack(): void {
    this.router.navigate(['dog', this.dog()!.id]);
  }

  private addLeavingReason(): void {
    const controlName = 'leavingReason';
    if (!this.editDogForm.contains(controlName)) {
      this.editDogForm.addControl(
        controlName, 
        new FormControl(null as LeavingReason | null, Validators.required)
      );
    }
  }

  private removeLeavingReason(): void {
    const controlName = 'leavingReason';
    if (!this.editDogForm.contains(controlName)) {
      this.editDogForm.removeControl(controlName);
    }
  }

  private dateFormatHelper(date: Date | null | undefined): string | null {
    return date ? formatDate(date, 'yyyy-MM-dd', this.locale) : null;
  }
}

// TODO: style forms nicer / view dog