import { Injectable, signal } from '@angular/core';
import { MenuItem, PrimeIcons } from 'primeng/api';

@Injectable({
  providedIn: 'root',
})
export class NavbarService {
  readonly isMenuCollapsed = signal(false);
  readonly isDrawerOpen = signal(false);
  readonly breadcrumbItems = signal<MenuItem[]>([]);
  sectionTitle = signal<string>('');

  toggleMenuCollapsed() {
    this.isMenuCollapsed.update((v) => !v);
  }

  toggleDrawerOpen() {
    this.isDrawerOpen.update((v) => !v);
  }

  getPathLabel(path: string | null): string {
    if (!path) return 'Biblioteca';

    if (path.includes('my-sessions')) return 'Mis Sesiones';
    if (path.includes('favourites')) return 'Favoritos';
    if (path.includes('public')) return 'Biblioteca';

    return 'Biblioteca';
  }

  getPathIcon(label: string | null) {
    if (!label) return PrimeIcons.GLOBE;

    if (label === 'Mis Sesiones') return PrimeIcons.BOOKMARK;
    if (label === 'Favoritos') return PrimeIcons.HEART;
    if (label === 'Biblioteca') return PrimeIcons.GLOBE;

    return PrimeIcons.GLOBE;
  }
}
