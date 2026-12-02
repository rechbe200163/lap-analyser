import { Routes } from '@angular/router';
import { Laps } from '@/laps/laps';
import { Tracks } from '@/features/tracks/tracks';
import { Sessions } from '@/sessions/sessions';
import { TrackDetail } from '@/features/tracks/track-detail';
// import { authGuard, guestGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'tracks', pathMatch: 'full' },
  {
    path: 'login',
    // canActivate: [guestGuard],
    loadComponent: () => import('./auth/auth.component').then((m) => m.AuthComponent),
  },
  { path: 'tracks', component: Tracks },
  { path: 'tracks/:trackId', component: TrackDetail },
  /* { path: 'sessions/:sessionId', loadComponent: () => import('./features/sessions/session-detail.page') },
  { path: 'compare', loadComponent: () => import('./features/compare/compare.page') },*/
  {
    path: 'account',
    // canActivate: [authGuard],
    loadComponent: () => import('./account/account.component').then((m) => m.AccountComponent),
  },
  { path: '**', redirectTo: 'laps' },
];
