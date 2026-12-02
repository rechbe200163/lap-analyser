import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { SupabaseService } from '../core/supabase.service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css'],
  imports: [ReactiveFormsModule],
})
export class AuthComponent {
  private readonly supabase = inject(SupabaseService);

  readonly loading = signal(false);
  readonly sent = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });

  async onSubmit(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const { error } = await this.supabase.signIn(this.form.getRawValue().email);
      if (error) throw error;
      this.sent.set(true);
      this.form.reset();
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Unbekannter Fehler');
    } finally {
      this.loading.set(false);
    }
  }
}
