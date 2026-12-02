import { TestBed } from '@angular/core/testing';
import { TrackService } from './trackService';
import { SupabaseService } from '@/core/supabase.service';

describe('TracksService', () => {
  let service: TrackService;
  let from: ReturnType<typeof vi.fn>;
  let select: ReturnType<typeof vi.fn>;

  // Hilfsfunktion: legt fest, was die "Datenbank" antwortet
  function dbReturns(data: unknown, error: unknown = null) {
    select = vi.fn().mockResolvedValue({ data, error });
    from = vi.fn().mockReturnValue({ select });

    TestBed.configureTestingModule({
      providers: [{ provide: SupabaseService, useValue: { client: { from } } }],
    });
    service = TestBed.inject(TrackService);
  }

  it('gibt die Tracks aus der DB zurück', async () => {
    const tracks = [
      { id: 1, name: 'Monza' },
      { id: 2, name: 'Spa' },
    ];
    dbReturns(tracks);

    expect(await service.getTracks()).toEqual(tracks);
  });

  it('fragt die Tabelle "tracks" mit allen Spalten ab', async () => {
    dbReturns([]);

    await service.getTracks();

    expect(from).toHaveBeenCalledWith('tracks');
    expect(select).toHaveBeenCalledWith('*');
  });

  it('wirft den Supabase-Fehler weiter', async () => {
    const dbError = { message: 'permission denied', code: '42501' };
    dbReturns(null, dbError);

    await expect(service.getTracks()).rejects.toEqual(dbError);
  });

  it('liefert [] statt null, wenn keine Daten kommen', async () => {
    dbReturns(null);

    expect(await service.getTracks()).toEqual([]);
  });
});
