import { computed, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ResponsiveService {
  private readonly isMobileScreen = signal(false);
  private readonly isTabletScreen = signal(false);

  readonly isMobile = computed(() => this.isMobileScreen());
  readonly isTablet = computed(() => this.isTabletScreen());
  readonly isDesktop = computed(() => !this.isMobileScreen() && !this.isTabletScreen());

  constructor() {
    this.setupMediaQueryListeners();
  }

  private setupMediaQueryListeners() {
    // Mobile: < 768px
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    // Tablet: 768px - 1023px
    const tabletQuery = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');

    const updateScreenSize = () => {
      this.isMobileScreen.set(mobileQuery.matches);
      this.isTabletScreen.set(tabletQuery.matches);
    };

    updateScreenSize(); // Initial check
    mobileQuery.addEventListener('change', updateScreenSize);
    tabletQuery.addEventListener('change', updateScreenSize);
  }
}
