import { Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { CardModule } from 'primeng/card';
import { Chip } from 'primeng/chip';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

import { Dog } from '../../core/models/dog.model';

@Component({
  selector: 'app-dog-card',
  standalone: true,
  imports: [CommonModule, CardModule, Chip, ButtonModule, TagModule],
  template: `
    <p-card>
      <div class="dog-info">
        @if (dog().deleted) {
          <p-tag severity="danger" value="Deleted" />
        } @else {
          <p-tag [value]="dog().currentStatus" />
        }
        <div class="chip-row">
          <p-chip [label]="dog().badgeId" />
          <p-chip [label]="dog().gender" [icon]="(dog().gender).toLowerCase() === 'male' ? 'pi pi-mars' : 'pi pi-venus'" />
        </div>
        <div class="info-row">
          <h3>{{ dog().name }}</h3>
        </div>
        <div class="info-row">
          <strong>Breed:</strong> {{ dog().breed }}
        </div>
        <div class="info-row">
          <strong>Kennelling Characteristic:</strong> {{ dog().kennellingCharacteristic }}
        </div>
      </div>

      @if(!dog().deleted) {
        <div class="actions-row">
          <p-button label="View Details" (onClick)="navigate(dog().id)"/>
        </div>
      }
    </p-card>
  `,
  styles: [`
    .p-card {
      width: 100%;
      margin-bottom: 1rem;
    }

    .dog-info {
      position: relative;
    }

    .p-tag {
      position: absolute;
      top: -25px;
      background: #162f3c;
    }

    .chip-row {
      display: flex;
      place-content: end;
      gap: 0.8rem;
    }

    .info-row,
    .actions-row {
      margin-bottom: 0.8rem;
      flex-direction: column;
      display: flex;

      > h3 {
        padding-bottom: 0.6rem;
      }
    }

    .actions-row {
      padding-top: 0.8rem;
    }

    .info-row strong {
      min-width: 100px;
      font-size: 0.85rem;
    }

  `]
})
export class DogCardComponent {
  private router = inject<Router>(Router);
  
  dog = input.required<Dog>();

  public navigate(dogId: string): void {
    this.router.navigate(['dog', dogId]);
  }
}
