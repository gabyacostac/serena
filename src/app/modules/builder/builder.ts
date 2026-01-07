import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { StepsInfo } from '@modules/library/components/steps-info/steps-info';
import { StretchPreview } from '@shared/components/stretch-preview/stretch-preview';
import { RoutePaths } from '@shared/constants/routes.constants';
import { ResponsiveService } from '@shared/services/responsive-service';
import { SessionsStretchesService } from '@shared/services/sessions-stretches.service';
import { SessionsService } from '@shared/services/sessions.service';
import { StretchesService } from '@shared/services/stretches.service';
import { Session, SessionStretch, Stretch, StretchStep } from '@shared/types';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DialogService } from 'primeng/dynamicdialog';
import { IftaLabelModule } from 'primeng/iftalabel';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { SkeletonModule } from 'primeng/skeleton';
import { StepperModule } from 'primeng/stepper';
import { TagModule } from 'primeng/tag';
import { StepPanelPassThrough } from 'primeng/types/stepper';
import { finalize, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-builder',
  imports: [
    ButtonModule,
    DragDropModule,
    FormsModule,
    IftaLabelModule,
    InputNumberModule,
    InputTextModule,
    ReactiveFormsModule,
    ScrollPanelModule,
    StepperModule,
    TagModule,
    DialogModule,
    SkeletonModule,
    StretchPreview,
  ],
  templateUrl: './builder.html',
  styleUrl: './builder.scss',
})
export class Builder {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(FormBuilder);
  private readonly dialogService = inject(DialogService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly navbarService = inject(NavbarService);
  private readonly stretchesService = inject(StretchesService);
  private readonly sessionsService = inject(SessionsService);
  private readonly sessionsStretchesService = inject(SessionsStretchesService);
  private readonly responsiveService = inject(ResponsiveService);

  protected readonly sessionId = this.route.snapshot.paramMap.get('id');
  protected readonly sessionIdNumber = this.sessionId ? Number(this.sessionId) : undefined;

  protected readonly isMobile = this.responsiveService.isMobile;
  protected readonly isTablet = this.responsiveService.isTablet;

  protected readonly previousSession = signal<Session | null>(null);
  protected readonly stepSelected = signal(1);
  protected readonly isSaving = signal(false);
  protected readonly selectedSessionStretches = signal<SessionStretch[]>([]);
  protected readonly selectedStretch = signal<Stretch | null>(null);
  protected readonly selectedStretchSteps = signal<StretchStep[]>([]);

  protected readonly availableStretches = toSignal(this.stretchesService.getStretches(), {
    initialValue: [],
  });

  protected readonly mode = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => (params.get('mode') as 'edit' | 'clone' | null) || 'create'),
    ),
    { initialValue: 'create' as 'edit' | 'clone' | 'create' },
  );

  protected readonly sessionConfigForm = this.formBuilder.group({
    title: ['', Validators.required],
    rest_duration: [10, Validators.min(0)],
  });

  protected step2PT: StepPanelPassThrough = {
    content: {
      class: 'h-full flex flex-col',
    },
  };

  constructor() {
    if (this.sessionIdNumber) {
      this.loadSession(this.sessionIdNumber);
    }

    effect(() => {
      this.navbarService.breadcrumbItems.set([
        {
          label: this.previousSession() ? 'Editar sesión' : 'Configura tu sesión',
          routerLink: [RoutePaths.builder],
        },
      ]);

      if (this.previousSession()) {
        this.navbarService.breadcrumbItems.update((items) => [
          ...items,
          { label: this.previousSession()?.title || '' },
        ]);
      }
    });
  }

  addStretch(stretchId: number) {
    const stretch = this.availableStretches().find((s) => s.id === stretchId)!;
    const stretchSession = this.parseStretchToSessionStretch(stretch);

    this.selectedSessionStretches.update((stretches) =>
      this.syncSessionStretches([...stretches, stretchSession]),
    );
  }

  removeStretch(index: number) {
    this.selectedSessionStretches.update((stretches) => {
      const updated = [...stretches];
      if (index > -1 && index < updated.length) {
        updated.splice(index, 1);
      }
      return this.syncSessionStretches(updated);
    });
  }

  drop(event: CdkDragDrop<SessionStretch[]>) {
    this.selectedSessionStretches.update((stretches) => {
      const clone = [...stretches];
      moveItemInArray(clone, event.previousIndex, event.currentIndex);
      return this.syncSessionStretches(clone);
    });
  }

  onDurationChange(index: number, value: number | null) {
    this.selectedSessionStretches.update((list) => {
      const clone = [...list];
      clone[index] = {
        ...clone[index],
        duration: value ?? 0,
      };
      return this.syncSessionStretches(clone);
    });
  }

  confirmCancelBuilder(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      header: 'Confirmar descarte de sesión',
      message: '¿Seguro que desea descartar la sesión? Los cambios no se guardarán.',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-circle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Descartar',
      },
      accept: () => {
        this.cancelBuilder();
        this.messageService.add({
          severity: 'info',
          summary: 'Sesión descartada',
          detail: 'Se ha descartado la sesión',
          life: 3000,
        });
      },
    });
  }

  cancelBuilder() {
    this.router.navigate([RoutePaths.home]);
  }

  saveSession() {
    if (this.sessionConfigForm.invalid) return;

    const currentMode = this.mode();
    const isEditMode = currentMode === 'edit' && this.previousSession() !== null;

    if (isEditMode) {
      // En modo edición, se muestra el diálogo para preguntar al usuario qué hacer
      this.confirmationService.confirm({
        message: '¿Desea sobrescribir la sesión original o crear una nueva?',
        header: 'Guardar sesión',
        acceptButtonProps: {
          label: 'Sobrescribir',
        },
        rejectButtonProps: {
          label: 'Crear nueva',
        },
        acceptButtonStyleClass: 'p-button-danger',
        rejectButtonStyleClass: 'p-button-primary',
        accept: () => {
          this.executeSessionSave(true);
        },
        reject: () => {
          this.executeSessionSave(false);
        },
      });
    } else {
      // En modo crear o clonar siempre se crea una nueva sesión (shouldOverwrite = false)
      this.executeSessionSave(false);
    }
  }

  private executeSessionSave(shouldOverwrite: boolean) {
    this.isSaving.set(true);

    const newSession: Session = {
      ...this.sessionConfigForm.value,
      // No se incluye el ID al crear una nueva sesión, sólo al editarla explícitamente
      ...(shouldOverwrite && this.sessionIdNumber ? { id: this.sessionIdNumber } : {}),
    };

    this.sessionsService
      .createOrUpdateSession(newSession)
      .pipe(
        switchMap((session) => {
          const sessionStretches = this.selectedSessionStretches().map((ss, index) => ({
            session_id: session.id as number,
            stretch_id: ss.stretch.id,
            position: index + 1,
            duration: ss.duration ?? 0,
          }));

          return this.sessionsStretchesService
            .replaceSessionStretches(session.id as number, sessionStretches)
            .pipe(
              switchMap(() => {
                // Si se está sobreescribiendo, soft delete de la sesión anterior
                if (
                  shouldOverwrite &&
                  this.previousSession() &&
                  this.previousSession()?.id !== session.id
                ) {
                  return this.sessionsService.softDeleteSession(
                    this.previousSession()!.id as number,
                  );
                }
                return of(session);
              }),
              map(() => session),
            );
        }),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: shouldOverwrite ? 'Sesión sobrescrita' : 'Sesión creada',
            detail: shouldOverwrite
              ? 'La sesión ha sido sobrescrita correctamente.'
              : 'Nueva sesión creada correctamente.',
          });
          this.router.navigate([RoutePaths.library, RoutePaths.sessions, RoutePaths.mySessions]);
        },
        error: (err) => {
          console.error('Error saving session', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo guardar la sesión.',
          });
        },
      });
  }

  private loadSession(sessionId: number) {
    this.sessionsService.getSessionById(sessionId).subscribe({
      next: (session) => {
        this.sessionConfigForm.patchValue(session);
        this.previousSession.set(session);

        this.selectedSessionStretches.set(
          this.syncSessionStretches(session.sessions_stretches ?? []),
        );
      },
      error: (err) => {
        console.error('Error loading session', err);
      },
    });
  }

  private parseStretchToSessionStretch(stretch: Stretch): SessionStretch {
    return {
      stretch,
      duration: 30,
    } as SessionStretch;
  }

  private syncSessionStretches(stretches: SessionStretch[]): SessionStretch[] {
    return stretches.map((sessionStretch, index) => ({
      ...sessionStretch,
      position: index + 1,
      duration: sessionStretch.duration ?? 0,
    }));
  }

  protected showStepsDialog(stretch: Stretch): void {
    this.selectedStretch.set(stretch);
    this.dialogService.open(StepsInfo, {
      data: {
        stretch: this.selectedStretch(),
      },
      header: this.selectedStretch()?.title,
      contentStyle: {
        height: '100%',
      },
      width: 'min(90%, 30rem)',
      closable: true,
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
    });
  }
}
