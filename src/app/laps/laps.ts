import { Component, computed, inject, OnInit, resource, signal } from '@angular/core';
import { Lap, LapsService } from '../laps.service';
import { DecimalPipe } from '@angular/common';
import { TelemtryService } from '../telemtry.service';
import { LapTimesChart } from '../lap-times-chart/lap-times-chart';
import { WidgetBuilder } from '@/widget-builder/widget-builder';

@Component({
  selector: 'app-laps',
  templateUrl: './laps.html',
  styleUrl: './laps.css',
  imports: [DecimalPipe, LapTimesChart, WidgetBuilder],
})
export class Laps implements OnInit {
  private readonly lapsService = inject(LapsService);
  private readonly telemtryService = inject(TelemtryService);
  protected readonly selectedLapTelemetry = resource({
    params: () => this.selectedLapId() ?? undefined, // undefined → kein Request
    loader: ({ params: lapId }) => this.telemtryService.getLapTelemetry(lapId),
  });

  readonly laps = signal<Lap[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly filter = signal<boolean>(false);

  public selectedLapId = signal<string | null>(null);

  readonly validLaps = computed(() => {
    const laps = this.laps();
    if (this.filter()) return laps.filter((lap) => lap.valid);
    return laps;
  });

  selectLap(lapId: string | null): void {
    this.selectedLapId.set(lapId);
  }

  async ngOnInit(): Promise<void> {
    try {
      this.laps.set(await this.lapsService.getLaps());
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Laps konnten nicht geladen werden');
    } finally {
      this.loading.set(false);
    }
  }
}
