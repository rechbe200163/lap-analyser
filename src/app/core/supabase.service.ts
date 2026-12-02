import { Injectable, computed, signal } from '@angular/core';
import { createClient, Session, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Database } from '@/core/database.types';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient<Database> = createClient<Database>(
    environment.supabaseUrl,
    environment.supabasePublishableKey,
  );

  private readonly _session = signal<Session | null>(null);
  readonly session = this._session.asReadonly();
  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly ready = signal(false);

  constructor() {
    this.client.auth.onAuthStateChange((_event, session) => {
      this._session.set(session);
      this.ready.set(true);
    });
  }

  signIn(email: string) {
    return this.client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/laps` },
    });
  }

  signOut() {
    return this.client.auth.signOut();
  }
}
