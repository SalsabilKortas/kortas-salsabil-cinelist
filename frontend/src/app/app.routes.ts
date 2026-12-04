import { Routes } from '@angular/router';
import { MediaList } from './pages/media-list/media-list';
import { MediaDetail } from './pages/media-detail/media-detail';
import { MediaForm } from './pages/media-form/media-form';
import { Login } from './pages/login/login';
import { adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'media', pathMatch: 'full' },
  { path: 'media', component: MediaList },
  { path: 'media/new', component: MediaForm, canActivate: [adminGuard] },
  { path: 'media/:id/edit', component: MediaForm, canActivate: [adminGuard] },
  { path: 'media/:id', component: MediaDetail },
  { path: 'login', component: Login },
  { path: '**', redirectTo: 'media' },
];