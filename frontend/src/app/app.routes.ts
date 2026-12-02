import { Routes } from '@angular/router';
import { MediaList } from './pages/media-list/media-list';
import { MediaDetail } from './pages/media-detail/media-detail';
import { MediaForm } from './pages/media-form/media-form';

export const routes: Routes = [
  { path: '', redirectTo: 'media', pathMatch: 'full' },
  { path: 'media', component: MediaList },
  { path: 'media/new', component: MediaForm },
  { path: 'media/:id/edit', component: MediaForm },
  { path: 'media/:id', component: MediaDetail },
  { path: '**', redirectTo: 'media' },
];