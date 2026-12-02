import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { SupabaseService } from './core/supabase.service';

// Wartet auf die wiederhergestellte Session, dann entscheiden
function whenReady() {
  const supabase = inject(SupabaseService);
  return toObservable(supabase.ready).pipe(
    filter(Boolean),
    take(1),
    map(() => supabase.user()),
  );
}

// /** Nur für eingeloggte User – sonst /login */
// export const authGuard: CanActivateFn = () => {
//   const router = inject(Router);
//   return whenReady().pipe(map((user) => (user ? true : router.createUrlTree(['/login']))));
// };

// /** Nur für Gäste – eingeloggt landet man direkt auf /laps */
// export const guestGuard: CanActivateFn = () => {
//   const router = inject(Router);
//   return whenReady().pipe(map((user) => (user ? router.createUrlTree(['/laps']) : true)));
// };
