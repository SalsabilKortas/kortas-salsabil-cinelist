import { Routes } from '@angular/router';
import { MediaList } from './pages/media-list/media-list';
import { MediaDetail } from './pages/media-detail/media-detail';

export const routes: Routes = [
  { path: '', redirectTo: 'media', pathMatch: 'full' },
  { path: 'media', component: MediaList },
  { path: 'media/:id', component: MediaDetail },
  { path: '**', redirectTo: 'media' },
];