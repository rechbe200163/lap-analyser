import { inject, Service } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from '@/core/supabase.service';
import { Tables } from '@/core/database.types';

export type Session = Tables<'sessions'>

@Service()
export class SessionService {
  private readonly client = inject(SupabaseService).client;

  async getByTrack(track:string): Promise<Session[]> {
    const {data,error} = await this.client.from('sessions').select('*').eq('track_id', track)
    if (error) throw error
    return data;
  }

}
