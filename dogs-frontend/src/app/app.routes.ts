import { Routes } from '@angular/router';

import { DogsListComponent } from './modules/dogs/dogs-list/dogs-list.component';
import { DogViewComponent } from './modules/dogs/dog-view/dog-view.component';
import { DogEditComponent } from './modules/dogs/dog-edit/dog-edit.component';

export const routes: Routes = [
  {
    path: '',
    component: DogsListComponent,
    title: 'Dogs List'
  },
  {
    path: 'dogs',
    component: DogsListComponent,
    title: 'Dogs List'
  },
  {
    path: 'dog/:id',
    component: DogViewComponent,
    title: 'View Dog'
  },
  {
    path: 'dog/:id/edit',
    component: DogEditComponent,
    title: 'Edit Dog Details'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
