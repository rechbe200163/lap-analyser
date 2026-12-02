import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import { ZardBreadcrumbImports } from '@/shared/components/breadcrumb';
import { ZardDropdownImports } from '@/shared/components/dropdown';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

interface Crumb {
  label: string
  url:string
}

@Component({
  imports: [ZardBreadcrumbImports],
  selector: 'app-head-nav',
  styleUrl: './head-nav.css',
  templateUrl: './head-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ lucideChevronDown })],
})
export class HeadNav {
  private readonly router = inject(Router);

  private readonly navigated = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
    { initialValue: null },
  );

  readonly breadcrumbs = computed<Crumb[]>(() => {
    this.navigated();

    const path = this.router.url.split(/[?#]/)[0]; // ?query und #fragment weg
    const segments = path.split('/').filter(Boolean); // "/tracks/suzuka" → ["tracks", "suzuka"]

    return segments.map((segment, i) => ({
      label: toLabel(decodeURIComponent(segment)),
      url: '/' + segments.slice(0, i + 1).join('/'),
    }));
  });
}

/** "rt_suzuka" → "Rt Suzuka", "lap-times" → "Lap Times" */
function toLabel(segment: string): string {
  return segment.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
