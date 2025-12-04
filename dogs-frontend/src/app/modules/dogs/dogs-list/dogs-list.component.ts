import { Component, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { SelectModule } from 'primeng/select';

import { DogsService } from '../../../core/services/dogs.service';
import { DogCardComponent } from '../../../shared/ui/dog-card.component';
import { DogsToolbarComponent } from '../../../shared/ui/dogs-toolbar.component';
import { DogFilter, Dog } from '../../../core/models/dog.model';
import { LoadingComponent } from '../../../shared/ui/loading.component';
import { toSignal } from '@angular/core/rxjs-interop';
// TODO: clean up imports, use index.ts for shared ui.
// TODO: tsconfig create @shared path

@Component({
  selector: 'app-dogs-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    ProgressSpinnerModule,
    MessageModule,
    PaginatorModule,
    ToastModule,
    SelectModule,
    DogCardComponent,
    DogsToolbarComponent,
    LoadingComponent
  ],
  providers: [MessageService],
  template: `
    <div class="dogs-list-container">
      <div class="header">
        <h2>Dogs</h2>
        <p-button label="Filter results" icon="pi pi-filter-fill" [loading]="loading()" (onClick)="showFilterOptions.set(!showFilterOptions())" />
      </div>
      <!-- Toolbar -->
      @if (showFilterOptions()) {
        <app-dogs-toolbar
          [showStatusCounts]="true"
          [showLiveControls]="false"
          [statusCounts]="statusCounts()"
          (filterChange)="onFilterChange($event)"
          (includeDeletedChange)="onIncludeDeletedChange($event)"
        ></app-dogs-toolbar>
      }

      <!-- Loading Spinner -->
      @if (loading()) {
        <app-loading loadingText="Loading dogs..."></app-loading>
      }

      <!-- Error Message -->
      @if (error() && !loading()) {
        <p-message 
          severity="error" 
          [closable]="true"
          (onClose)="clearError()"
        >{{ error() || '' }}</p-message>
      }

      <!-- Dogs Grid -->
      @if (!loading() && !error()) {
        <div class="dogs-grid">
        @for (dog of dogs(); track dog) {
          <app-dog-card [dog]="dog"></app-dog-card>
        }

          <!-- Empty State -->
          @if (dogs()?.length === 0) {
            <div class="empty-state">
              <i class="pi pi-search" style="font-size: 3rem; color: #6c757d;"></i>
              <h3>No dogs found</h3>
              <p>Try adjusting your search filters.</p>
            </div>
          }
        </div>
      }

      <!-- Pagination -->
      @if (dogsLength() > 0) {
        @if (size(); as size) {
          @if (total(); as total) {
            @if (page(); as page) {
              <div class="flex items-center justify-end">
                  <span class="mx-1 text-color">Items per page: </span>
                  <p-select [options]="paginationOptions" optionLabel="label" optionValue="value" [(ngModel)]="paginationCounter" (ngModelChange)="onPageSizeChange($event)" />
                  <p-paginator [first]="(page - 1) * size" [rows]="size" [totalRecords]="total" (onPageChange)="onPageChange($event)" [showCurrentPageReport]="true"
                      currentPageReportTemplate="{first} - {last} of {totalRecords}" [showPageLinks]="false" [showFirstLastIcon]="false" ></p-paginator>
              </div>
            }
          }
        }
      }
    </div>

    <!-- Toast Messages -->
    <p-toast></p-toast>
  `,
  styles: [`
    .dogs-list-container {
      padding: 1rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: row;
      align-items: end;
      justify-content: space-between;
      text-align: center;
      color: #38bdf8;
    }

    .dogs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
      margin: 2rem 0;
    }

    .empty-state {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      text-align: center;
      color: #6c757d;
    }

    .empty-state h3 {
      margin: 1rem 0 0.5rem 0;
      color: #495057;
    }

    .empty-state p {
      margin: 0.5rem 0;
    }

    .p-paginator {
      margin-left: 0.6rem;
    }

    @media (max-width: 768px) {
      .dogs-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .dogs-list-container {
        padding: 0.5rem;
      }
    }

  `]
})
export class DogsListComponent {
  private dogsService = inject<DogsService>(DogsService);

  dogs = toSignal<Dog[]>(this.dogsService.dogs$);
  loading = toSignal<boolean>(this.dogsService.loading$);
  error = toSignal<string | null>(this.dogsService.error$);
  total = toSignal<number>(this.dogsService.total$);
  size = toSignal<number>(this.dogsService.size$);
  page = toSignal<number>(this.dogsService.page$);
  statusCounts = toSignal<any>(this.dogsService.statusCounts$);

  paginationOptions = [
      { label: 5, value: 5 },
      { label: 10, value: 10 },
      { label: 20, value: 20 },
      { label: 50, value: 50 }
  ];
  paginationCounter: number = 10;
  paginationSize: number = 0;

  showFilterOptions = signal(false);

  dogsLength = computed(() => this.dogs()?.length ?? 0);

  constructor() {
    this.dogsService.loadDogs();
  }

  public clearError(): void {
    this.dogsService.clearError();
  }

  public onFilterChange(filter: DogFilter): void {
    this.dogsService.setFilter(filter);
  }

  public onIncludeDeletedChange(include: boolean): void {
    this.dogsService.setIncludeDeleted(include);
  }

  public onPageSizeChange(newSize: number) {
    this.dogsService.setSize(newSize);
  }

  public onPageChange(event: PaginatorState): void {
    const first = event.first ?? 0;
    const rows = event.rows ?? 10;

    const newPage = Math.floor(first / rows) + 1;
    const newSize = rows;
    
    // Use the service's setSize and setPage methods which handle the logic internally
    this.dogsService.setSize(newSize);
    this.dogsService.setPage(newPage);
  }
}



