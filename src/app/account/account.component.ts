import { Component, inject, input } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { SupabaseService } from '../core/supabase.service';

@Component({
  selector: 'app-account',
  template: `
    <div class="form-widget">
      <p>
        Eingeloggt als <strong>{{ user()?.email }}</strong>
      </p>
      <button type="button" class="button block" (click)="signOut()">Sign Out</button>
    </div>
  `,
})
export class AccountComponent {
  private readonly supabase = inject(SupabaseService);
  readonly user = inject(SupabaseService).user;

  signOut() {
    return this.supabase.signOut();
  }
}
