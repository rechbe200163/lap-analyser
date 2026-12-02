import { Component, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SupabaseService } from './core/supabase.service';
import { ZardBreadcrumbImports } from './shared/components/breadcrumb';
import { ZardSidebarImports } from './shared/components/sidebar';
import { ZardSeparatorComponent } from './shared/components/separator';
import { Sidebar15SidebarRightComponent } from './shared/blocks/sidebar-15/sidebar-15-sidebar-right.component';
import { Sidebar15SidebarLeftComponent } from './shared/blocks/sidebar-15/sidebar-15-sidebar-left.component';
import { HeadNav } from '@/head-nav/head-nav';
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    ZardSidebarImports,
    ZardSidebarImports,
    Sidebar15SidebarRightComponent,
    Sidebar15SidebarLeftComponent,
    ZardSeparatorComponent,
    HeadNav,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);
  private wasLoggedIn = false;

  constructor() {
    // Logout (auch in einem anderen Tab) -> zurück zum Login
    effect(() => {
      const loggedIn = !!this.supabase.user();
      if (this.wasLoggedIn && !loggedIn) this.router.navigate(['/login']);
      this.wasLoggedIn = loggedIn;
    });
  }
}
