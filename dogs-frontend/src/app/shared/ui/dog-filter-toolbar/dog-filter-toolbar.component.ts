import { Component, output, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InputGroupModule } from 'primeng/inputgroup';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { FloatLabelModule } from 'primeng/floatlabel';

import { DogFilter, DogStatusCount } from '@core/models';

@Component({
  selector: 'app-dog-filter-toolbar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    InputGroupModule,
    ButtonModule,
    ToggleButtonModule,
    TagModule,
    ToolbarModule,
    FloatLabelModule
  ],
  template: `
    <p-toolbar>
      <ng-template pTemplate="right">
        <div class="toolbar-controls">
          <!-- Search Filters -->
          <div class="search-filters">
            <p-inputgroup>
              <p-floatlabel>
                <input pInputText id="nameFilter" [(ngModel)]="nameFilter" (input)="onFilterChange()" />
                <label for="nameFilter">Name</label>
              </p-floatlabel>
            </p-inputgroup>

            <p-inputgroup>
              <p-floatlabel>
                <input pInputText id="breedFilter" [(ngModel)]="breedFilter" (input)="onFilterChange()" />
                <label for="breedFilter">Breed</label>
              </p-floatlabel>
            </p-inputgroup>

            <p-inputgroup>
              <p-floatlabel>
                <input pInputText id="supplierFilter" [(ngModel)]="supplierFilter" (input)="onFilterChange()" />
                <label for="supplierFilter">Supplier</label>
              </p-floatlabel>
            </p-inputgroup>
          </div>

          <!-- Include Deleted Toggle -->
          <div class="toggle-section">
            <label>Include Deleted:</label>
            <p-toggleButton 
              [(ngModel)]="includeDeleted"
              (onChange)="onIncludeDeletedChange()"
              onLabel="Yes" 
              offLabel="No"
              class="p-button-sm"
            ></p-toggleButton>
          </div>

          <!-- Status Counts (Optional) -->
           @if (showStatusCounts()) {
            <div class="status-counts">
              <p-tag value="In Service" severity="success" [style]="{'margin-right': '0.5rem'}">
                {{ statusCounts()?.inService || 0 }}
              </p-tag>
              <p-tag value="In Training" severity="info" [style]="{'margin-right': '0.5rem'}">
                {{ statusCounts()?.inTraining || 0 }}
              </p-tag>
              <p-tag value="Retired" severity="warn" [style]="{'margin-right': '0.5rem'}">
                {{ statusCounts()?.retired || 0 }}
              </p-tag>
              <p-tag value="Left" severity="danger">
                {{ statusCounts()?.left || 0 }}
              </p-tag>
            </div>
          }

          <!-- Live Updates Controls (Optional) -->
           @if (showLiveControls()) {
            <div class="live-controls">
              <p-button 
                [label]="isLiveMode() ? 'Stop Live' : 'Start Live'" 
                [icon]="isLiveMode() ? 'pi pi-stop' : 'pi pi-play'"
                [severity]="isLiveMode() ? 'danger' : 'success'"
                size="small"
                (onClick)="onToggleLive.emit()"
              ></p-button>
            </div>
           }

          <!-- Clear Filters -->
          <p-button 
            label="Clear" 
            icon="pi pi-times" 
            size="small"
            severity="secondary"
            (onClick)="clearFilters()"
          ></p-button>
        </div>
      </ng-template>
    </p-toolbar>
  `,
  styles: [`
    .p-toolbar {
      margin-top: 2rem;
      padding: 2rem 1rem 1.2rem;
    }

    .toolbar-controls {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .search-filters {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .filter-input {
      width: 120px;
    }

    .toggle-section {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .toggle-section label {
      font-size: 0.9rem;
    }

    .status-counts {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .live-controls {
      display: flex;
      align-items: center;
    }

    @media (max-width: 768px) {
      .toolbar-controls {
        flex-direction: column;
        align-items: stretch;
        gap: 0.5rem;
      }

      .search-filters {
        justify-content: center;
      }

      .filter-input {
        width: 100px;
      }

      .status-counts {
        justify-content: center;
        flex-wrap: wrap;
      }
    }

    @media (max-width: 480px) {
      .search-filters {
        flex-direction: column;
      }

      .filter-input {
        width: 100%;
      }
    }
  `]
})
export class DogFilterToolbarComponent {
  filterChange = output<DogFilter>();
  includeDeletedChange = output<boolean>();
  onToggleLive = output<void>();

  showStatusCounts = input<boolean>(false);
  showLiveControls = input<boolean>(false);
  isLiveMode = input<boolean>(false);
  statusCounts = input<DogStatusCount | null>(null);

  nameFilter = '';
  breedFilter = '';
  supplierFilter = '';
  includeDeleted = false;

  onFilterChange(): void {
    const filter: DogFilter = {};
    
    if (this.nameFilter.trim()) {
      filter.name = this.nameFilter.trim();
    }
    if (this.breedFilter.trim()) {
      filter.breed = this.breedFilter.trim();
    }
    if (this.supplierFilter.trim()) {
      filter.supplier = this.supplierFilter.trim();
    }

    this.filterChange.emit(filter);
  }

  onIncludeDeletedChange(): void {
    this.includeDeletedChange.emit(this.includeDeleted);
  }

  clearFilters(): void {
    this.nameFilter = '';
    this.breedFilter = '';
    this.supplierFilter = '';
    this.includeDeleted = false;
    
    this.filterChange.emit({});
    this.includeDeletedChange.emit(false);
  }
}
