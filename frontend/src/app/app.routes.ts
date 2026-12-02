import { Routes } from '@angular/router';
import { MediaList } from './pages/media-list/media-list';

export const routes: Routes = [
  { path: '', redirectTo: 'media', pathMatch: 'full' },
  { path: 'media', component: MediaList },
  { path: '**', redirectTo: 'media' },
];