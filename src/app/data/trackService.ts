import { inject, Service } from '@angular/core';
import { Tables } from '@/core/database.types';
import { SupabaseService } from '@/core/supabase.service';
import { parseOutline } from '@/track-outline/track-outline.utils';
import { Point } from '@/track-outline/track-outline';
import { QueryData } from '@supabase/supabase-js';

export type Track = Omit<Tables<'tracks'>, 'outline'> & { outline: Point[] };
export type TrackWithCorners = QueryData<ReturnType<TrackService['withCornersQuery']>>;

@Service()
export class TrackService {
  private readonly client = inject(SupabaseService).client;

  async getTracks(): Promise<Track[]> {
    const { data, error } = await this.client.from('tracks').select('*');
    if (error) throw error;
    return (data ?? []).map((t) => ({ ...t, outline: parseOutline(t.outline) }));
  }

  async getWithCorners(id: string): Promise<TrackWithCorners> {
    const { data, error } = await this.withCornersQuery(id);
    if (error) throw error;
    return data;
  }

  private withCornersQuery(id: string) {
    return this.client
      .from('tracks')
      .select('*, corners:track_corners(*)')
      .eq('id', id)
      .order('number', { referencedTable: 'corners' })
      .single();
  }
}
