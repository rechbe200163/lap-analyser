import { Component, inject, input, resource } from '@angular/core';
import { SessionService } from '@/data/session.service';
import { ZardCardComponent } from '@/shared/components/card';

@Component({
  imports: [ZardCardComponent],
  selector: 'app-sessions',
  styleUrl: './sessions.css',
  templateUrl: './sessions.html',
})
export class Sessions {
  private readonly sessionService = inject(SessionService);

  trackId = input.required<string>();

  readonly sessions = resource({
    params: () => ({ trackId: this.trackId() }),
    loader: ({ params }) => this.sessionService.getByTrack(params.trackId),
  });
}
