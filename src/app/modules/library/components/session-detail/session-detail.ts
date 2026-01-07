import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { StretchPreview } from '@shared/components/stretch-preview/stretch-preview';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';
import { ResponsiveService } from '@shared/services/responsive-service';
import { SessionsFavouritesService } from '@shared/services/sessions-favourites.service';
import { SessionsService } from '@shared/services/sessions.service';
import { Session } from '@shared/types/session.type';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ChipModule } from 'primeng/chip';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-session-detail',
  standalone: true,
  imports: [
    ButtonModule,
    CardModule,
    ScrollPanelModule,
    ChipModule,
    ToggleSwitchModule,
    FormsModule,
    SkeletonModule,
    TagModule,
    TooltipModule,
    StretchPreview,
  ],
  templateUrl: './session-detail.html',
})
export class SessionDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly authService = inject(AuthService);
  private readonly navbarService = inject(NavbarService);
  private readonly sessionsService = inject(SessionsService);
  private readonly sessionsFavouritesService = inject(SessionsFavouritesService);
  private readonly responsiveService = inject(ResponsiveService);

  protected readonly isMobile = this.responsiveService.isMobile;
  protected readonly isTablet = this.responsiveService.isTablet;

  private readonly sessionId = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly session = toSignal(this.sessionsService.getSessionById(this.sessionId), {
    initialValue: {} as Session,
  });

  protected readonly isLoggedIn = computed(() => this.authService.isLoggedIn());
  protected readonly userLogged = computed(() => this.authService.session()?.user);
  protected readonly sessions_stretches = computed(() => this.session().sessions_stretches);

  protected isSoundActivated = false;

  protected readonly isFavourite = signal(false);

  constructor() {
    effect(() => {
      this.navbarService.sectionTitle.set(this.session().title ?? '');
    });
    effect(() => {
      const returnPath = this.route.snapshot.queryParamMap.get('returnPath');
      const pathLabel = this.navbarService.getPathLabel(returnPath);
      const PathIcon = this.navbarService.getPathIcon(pathLabel);
      this.navbarService.breadcrumbItems.set([
        {
          label: pathLabel,
          routerLink: returnPath
            ? [returnPath]
            : [RoutePaths.library, RoutePaths.sessions, RoutePaths.public],
          icon: PathIcon,
        },
        {
          label: this.session().title!,
          styleClass: 'text-teal-800',
        },
      ]);
    });

    this.initFavourite();
  }

  protected playSession(sessionId: number) {
    this.router.navigate([RoutePaths.player, sessionId], {
      queryParams: { sound: this.isSoundActivated ? '1' : '0' },
    });
  }

  protected editSession(sessionId: number) {
    this.router.navigate([RoutePaths.builder, sessionId], {
      queryParams: { mode: 'edit' },
    });
  }

  protected cloneSession(sessionId: number) {
    this.router.navigate([RoutePaths.builder, sessionId], {
      queryParams: { mode: 'clone' },
    });
  }

  protected deleteSession(id: number) {
    this.confirmationService.confirm({
      message: '¿Estás seguro de eliminar esta sesión?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: {
        label: 'Eliminar',
      },
      rejectButtonProps: {
        label: 'Cancelar',
      },
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary',
      accept: () => {
        this.sessionsService.softDeleteSession(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sesión eliminada',
              detail: 'La sesión ha sido eliminada correctamente.',
            });
            this.router.navigate([RoutePaths.library, RoutePaths.sessions, RoutePaths.mySessions]);
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudo eliminar la sesión.',
            });
          },
        });
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelado',
          detail: 'La sesión no ha sido eliminada.',
        });
      },
    });
  }

  protected recoverSession(id: number) {
    this.confirmationService.confirm({
      message: '¿Desea restaurar esta sesión?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: {
        label: 'Restaurar',
      },
      acceptButtonStyleClass: 'p-button-primary',
      rejectButtonStyleClass: 'p-button-secondary',
      accept: () => {
        this.sessionsService.recoverSession(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sesión restaurada',
              detail: 'La sesión ha sido restaurada correctamente.',
            });
            this.router.navigate([RoutePaths.library, RoutePaths.sessions, RoutePaths.mySessions]);
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudo restaurar la sesión.',
            });
          },
        });
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelado',
          detail: 'La sesión no ha sido restaurada.',
        });
      },
    });
  }

  protected toggleFavourite() {
    this.sessionsFavouritesService.toggleSessionFavourite(this.sessionId).subscribe({
      next: ({ isFavourite }) => {
        this.isFavourite.set(isFavourite);

        this.messageService.add({
          severity: 'success',
          summary: isFavourite ? 'Añadida a favoritos' : 'Eliminada de favoritos',
          detail: isFavourite
            ? 'La sesión ha sido añadida a favoritos.'
            : 'La sesión ha sido eliminada de favoritos.',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar favoritos.',
        });
      },
    });
  }

  private initFavourite() {
    this.sessionsFavouritesService.isSessionFavourite(this.sessionId).subscribe({
      next: (v) => this.isFavourite.set(v),
      error: () => this.isFavourite.set(false),
    });
  }
}
