import { inject, Injectable } from '@angular/core';
import { SupabaseService } from '../core/supabase.service';
import { Tables } from '@/core/database.types';

export type Lap = Tables<'laps'>;

@Injectable({ providedIn: 'root' })
export class LapsService {
  private readonly client = inject(SupabaseService).client;

  async getLaps(): Promise<Lap[]> {
    const { data, error } = await this.client
      .from('laps')
      .select('*, sessions(track, layout, car)')
      .order('recorded_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getLapsBySession(sessionId: string): Promise<Lap[]> {
    const { data, error } = await this.client.from('laps').select('*').eq('session_id', sessionId);
    if (error) throw error;
    return data;
  }
}
