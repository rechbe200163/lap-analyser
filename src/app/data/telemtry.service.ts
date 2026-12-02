import { inject, Service } from '@angular/core';
import { SupabaseService } from '../core/supabase.service';
import { Tables } from '@/core/database.types';

export interface LapChannels {
  distM: number[]; // Meter seit der Linie (~alle 3 m)
  s: number[]; // Streckenposition 0…1 → passt zu entry_s/apex_s/exit_s
  timeMs: number[];
  speedKmh: number[];
  throttle: number[]; // 0…1
  brake: number[]; // 0…1
  gear: number[]; // -1 = R, 0 = N
  steer: number[];
  x: number[];
  z: number[];
}

export type Telemetry = Omit<Tables<'lap_traces'>, 'channels'> & {
  channels: LapChannels;
};
@Service()
export class TelemtryService {
  private readonly client = inject(SupabaseService).client;

  async getLapTelemetry(lapId: string): Promise<Telemetry | null> {
    const { data, error } = await this.client
      .from('lap_traces')
      .select('*')
      .eq('lap_id', lapId)
      .maybeSingle() // es gibt nur einen Trace pro Lap
      .overrideTypes<Telemetry>();
    if (error) throw error;
    return data;
  }
}
