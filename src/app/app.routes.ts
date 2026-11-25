import { Routes } from '@angular/router';
// import { authGuard, guestGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'laps' },
  {
    path: 'login',
    // canActivate: [guestGuard],
    loadComponent: () => import('./auth/auth.component').then((m) => m.AuthComponent),
  },
  {
    path: 'laps',
    // canActivate: [authGuard],
    loadComponent: () => import('./laps/laps').then((m) => m.Laps),
  },
  {
    path: 'account',
    // canActivate: [authGuard],
    loadComponent: () => import('./account/account.component').then((m) => m.AccountComponent),
  },
  { path: '**', redirectTo: 'laps' },
];
