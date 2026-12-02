import { Component, computed, inject, input, resource } from '@angular/core';
import { TrackService } from '@/data/trackService';
import { SessionService } from '@/data/session.service';
import { SIGNAL } from '@angular/core/primitives/signals';
import { WidgetBuilder } from '@/widget-builder/widget-builder';

@Component({
  imports: [WidgetBuilder],
  selector: 'app-track-detail',
  styleUrl: './track-detail.css',
  templateUrl: './track-detail.html',
})
export class TrackDetail {
  private readonly trackService = inject(TrackService);
  private readonly sessionService = inject(SessionService);

  trackId = input.required<string>();

  trackWithCorners = resource({
    params: () => this.trackId() ?? undefined,
    loader: ({ params: id }) => this.trackService.getWithCorners(id),
  });

  sessions = resource({
    params: () => this.trackId() ?? undefined,
    loader: ({ params: id }) => this.sessionService.getByTrack(id),
  });
}


