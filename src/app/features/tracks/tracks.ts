import { Component, inject,  resource } from '@angular/core';
import {  TrackService } from '@/data/trackService';
import { ZardCardImports } from '@/shared/components/card';
import { TrackOutline } from '@/track-outline/track-outline';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ZardCardImports, TrackOutline, DecimalPipe, RouterLink],
  selector: 'app-tracks',
  styleUrl: './tracks.css',
  templateUrl: './tracks.html',
})
export class Tracks {
  private readonly tracksService = inject(TrackService);

  readonly tracks = resource({
    loader: () => this.tracksService.getTracks(),
  });
}

