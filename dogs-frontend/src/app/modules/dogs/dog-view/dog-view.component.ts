import { Component, computed, DestroyRef, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';

import { catchError, of } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { Chip } from 'primeng/chip';
import { TagModule } from 'primeng/tag';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { PanelModule } from 'primeng/panel';

import { DogsService } from '../../../core/services/dogs.service';
import { Dog } from '../../../core/models/dog.model';
import { LoadingComponent } from '../../../shared/ui/loading.component';

@Component({
  selector: 'app-dog-view',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ProgressSpinnerModule,
    ToastModule,
    Chip,
    TagModule,
    MessageModule,
    ConfirmDialog,
    PanelModule,
    LoadingComponent
  ],
  providers: [ConfirmationService, MessageService],
  template: `
    <div class="dog-details-container">
      <p-button label="Back to list" icon="pi pi-arrow-left" variant="text" (onClick)="navigateBack()" />

      <!-- Loading Spinner -->
      @if (loading()) {
        <app-loading loadingText="Loading dog..."></app-loading>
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
      <!-- Dog details -->
        @if (dog(); as dog) {
          <p-panel header="Dog details">
            <div class="dog-details">
              @if (dog.deleted) {
                <p-tag severity="danger" value="Deleted" />
              } @else {
                <p-tag [value]="dog.currentStatus" />
              }
              <div class="chip-row">
                <p-chip [label]="dog.badgeId" />
                <p-chip [label]="dog.gender" [icon]="(dog.gender).toLowerCase() === 'male' ? 'pi pi-mars' : 'pi pi-venus'" />
              </div>
              <div class="info-row">
                <h1>{{ dog.name }}</h1>
              </div>
              <div class="info-row">
                <strong>Breed:</strong> {{ dog.breed }}
              </div>
              <div class="info-row">
                <strong>Kennelling Characteristic:</strong> {{ dog.kennellingCharacteristic }}
              </div>
              <div class="info-row">
                <strong>Birth Date:</strong> {{ dog.birthDate | date }}
              </div>
              <div class="info-row">
                <strong>Badge Id:</strong> {{ dog.badgeId }}
              </div>
              <div class="info-row">
                <strong>Supplier:</strong> {{ dog.supplier }}
              </div>
              <div class="info-row">
                <strong>Acquired:</strong> {{ dog.dateAcquired | date }}
              </div>
              <div class="info-row">
                <strong>Created:</strong> {{ dog.createdAt | date }}
              </div>
              <div class="info-row">
                <strong>Updated:</strong> {{ dog.updatedAt | date }}
              </div>
              @if (dog.leavingDate) {
                <div class="leaving">
                  <div class="info-row">
                    <strong>Leaving Date:</strong> {{ dog.leavingDate | date }}
                  </div>
                  <div class="info-row">
                    <strong>Reason:</strong> {{ dog.leavingReason }}
                  </div>
                </div>
              }
            </div>

            <div class="actions-row">
              <p-button label="Edit" (onClick)="editDog()" />
              <p-button label="Delete" severity="danger" (onClick)="deleteDog($event)" />
            </div>
          </p-panel>
        }
      }
    </div>
    <p-toast />
    <p-confirmdialog />
  `,
  styles: [`
    .dog-details-container {
      padding: 1rem;
      max-width: 600px;
      margin: 0 auto;
    }

    .dog-details {
      display: flex;
      flex-direction: column;
      align-items: start;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 2rem;
    }

    .info-row {
      display: flex;
      flex-direction: column;
      align-items: start;
      flex-wrap: wrap;
      margin-top: 0.8rem;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      gap: 1rem;
    }

    .p-tag {
      background: #162f3c;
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
export class DogViewComponent {
  private destroyRef = inject<DestroyRef>(DestroyRef);
  private activatedRoute = inject<ActivatedRoute>(ActivatedRoute);
  private router = inject<Router>(Router);
  private dogsService = inject<DogsService>(DogsService);
  private confirmationService = inject<ConfirmationService>(ConfirmationService);
  private messageService = inject<MessageService>(MessageService);

  private paramMap: Signal<ParamMap | undefined> = toSignal(this.activatedRoute.paramMap);
  private dogId = computed(() => this.paramMap()?.get('id') ?? ''); // TODO: Might be null
  
  dog = toSignal<Dog>(this.dogsService.getDog(this.dogId()));

  loading = toSignal<boolean>(this.dogsService.loading$);
  error = toSignal<string | null>(this.dogsService.error$);
  
  public navigateBack(): void {
    this.router.navigate(['dogs']);
  }

  public editDog(): void {
    this.router.navigate(['dog', this.dog()!.id, 'edit']);
  }

  public deleteDog(event: Event): void {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Are you sure that you want to delete this dog?',
        header: `Delete ${this.dog()?.name}`,
        closable: true,
        closeOnEscape: true,
        icon: 'pi pi-exclamation-triangle',
        rejectButtonProps: {
            label: 'No',
            severity: 'secondary',
            outlined: true,
        },
        acceptButtonProps: {
            label: 'Yes, delete',
        },
        accept: () => {
          this.softDeleteDog();
        }
    });
  }

  public clearError(): void {
    this.dogsService.clearError();
  }

  private softDeleteDog(): void {
    const sub = this.dogsService.deleteDog(this.dog()!.id)
      .pipe(catchError(() => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'An error occurred, failed to delete dog' });
        return of(null);
      }))
      .subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Deleted', detail: `You have successfully deleted ${this.dog()?.name}` });
        this.dogsService.refresh();
        this.navigateBack();
      });

    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}

