import { Component, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { StepsInfo } from '@modules/library/components/steps-info/steps-info';
import { RoutePaths } from '@shared/constants/routes.constants';
import { ResponsiveService } from '@shared/services/responsive-service';
import { SessionsService } from '@shared/services/sessions.service';
import { Session, SessionStretch } from '@shared/types';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogService } from 'primeng/dynamicdialog';
import { KnobModule } from 'primeng/knob';
import { ProgressBarModule } from 'primeng/progressbar';
import { map } from 'rxjs';
import { SessionSave } from './session-save/session-save';

@Component({
  selector: 'app-player',
  imports: [ButtonModule, FormsModule, ProgressBarModule, CardModule, KnobModule, BadgeModule],
  templateUrl: './player.html',
})
export class Player implements OnDestroy {
  private readonly dialogService = inject(DialogService);
  private readonly sessionsService = inject(SessionsService);
  private readonly navbarService = inject(NavbarService);
  private readonly responsiveService = inject(ResponsiveService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly isMobile = this.responsiveService.isMobile;
  protected readonly isTablet = this.responsiveService.isTablet;

  private readonly sessionId = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly session = toSignal(this.sessionsService.getSessionById(this.sessionId), {
    initialValue: {} as Session,
  });

  protected readonly isSoundActivated = toSignal(
    this.route.queryParamMap.pipe(map((p) => p.get('sound') === '1')),
    { initialValue: false },
  );

  // State
  readonly currentIndex = signal(0);
  readonly isPlaying = signal(false);
  readonly isSessionCompleted = signal(false);

  readonly timeLeft = signal(0);
  readonly totalTime = signal(0);

  readonly isRestPhase = signal(false);

  readonly globalElapsed = signal(0);

  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  private readonly noteAudio = new Audio('sounds/music-note.mp3');

  // Computed
  readonly stretches = computed<SessionStretch[]>(() => {
    const s = this.session();
    const list = s?.sessions_stretches ?? [];
    if (!list.length) return [];
    return [...list].sort((a, b) => a.position - b.position);
  });

  readonly hasStretches = computed(() => this.stretches().length > 0);

  readonly totalRoutineTimeSec = computed(() => {
    const ordered = this.stretches();
    if (!ordered.length) return 0;

    const base = ordered.reduce((acc, stretch) => acc + stretch.duration, 0);
    const rest = this.restDurationSec();
    const restCount = ordered.length > 1 ? ordered.length - 1 : 0;

    return base + rest * restCount;
  });

  readonly restDurationSec = computed(() => {
    const rest = this.session()?.rest_duration ?? 0;
    return rest > 0 ? rest : 0;
  });

  readonly currentStretch = computed<SessionStretch | null>(() => {
    const stretchList = this.stretches();
    return stretchList[this.currentIndex()] ?? null;
  });

  readonly exerciseProgress = computed(() => {
    const total = this.totalTime();
    const left = this.timeLeft();
    if (!total) return 0;

    const elapsed = total - left;
    return (elapsed / total) * 100;
  });

  readonly knobValue = computed(() => this.exerciseProgress());

  readonly knobColor = computed(() =>
    this.isRestPhase() ? 'var(--p-teal-400)' : 'var(--p-primary-color)',
  );

  readonly totalProgress = computed(() => {
    const total = this.totalRoutineTimeSec();
    if (!total) return 0;
    return (this.globalElapsed() / total) * 100;
  });

  readonly isFirst = computed(() => this.currentIndex() === 0);

  readonly isLast = computed(() => {
    const list = this.stretches();
    return list.length > 0 && this.currentIndex() === list.length - 1;
  });

  readonly playerButtonIcon = computed(() => {
    if (this.isPlaying()) {
      return 'pi pi-pause';
    } else if (this.isSessionCompleted()) {
      return 'pi pi-replay';
    } else {
      return 'pi pi-play';
    }
  });

  constructor() {
    effect(() => {
      this.navbarService.breadcrumbItems.set([
        {
          label: this.session().title!,
          styleClass: 'text-teal-800',
        },
      ]);
    });

    this.setupnoteAudio();
  }

  ngOnDestroy(): void {
    this.clearTimer();
    this.noteAudio.pause();
  }

  private setupnoteAudio(): void {
    this.noteAudio.preload = 'auto';
    this.noteAudio.volume = 0.6;
    this.noteAudio.load();
  }

  private playnote(): void {
    if (!this.isSoundActivated()) return;

    try {
      this.noteAudio.pause();
      this.noteAudio.currentTime = 0;
      void this.noteAudio.play();
    } catch {
      console.error('No se pudo reproducir el sonido');
    }
  }

  // Controls
  togglePlay(): void {
    if (this.isPlaying()) {
      this.pause();
    } else {
      this.play();
    }
  }

  play(): void {
    if (!this.currentStretch()) return;
    if (this.isPlaying()) return;

    this.isPlaying.set(true);

    if (this.timeLeft() === 0) this.startCurrentStretch();
    else this.scheduleTick();
  }

  pause(): void {
    this.isPlaying.set(false);
    this.clearTimer();
  }

  replay(): void {
    this.reset();
    this.play();
  }

  reset(): void {
    this.clearTimer();
    this.isPlaying.set(false);
    this.currentIndex.set(0);
    this.globalElapsed.set(0);
    this.isRestPhase.set(false);
    this.initTimesForCurrent();
    this.isSessionCompleted.set(false);
  }

  next(): void {
    this.clearTimer();

    const list = this.stretches();
    if (!list.length) return;

    const current = this.currentIndex();
    if (current >= list.length - 1) {
      return;
    }

    const nextIndex = current + 1;
    this.currentIndex.set(nextIndex);
    this.isRestPhase.set(false);
    this.initTimesForCurrent();

    const baseElapsed = this.computeElapsedForIndex(nextIndex);
    this.globalElapsed.set(baseElapsed);

    if (this.isPlaying()) this.startCurrentStretch();
  }

  prev(): void {
    this.clearTimer();

    const list = this.stretches();
    if (!list.length) return;

    const current = this.currentIndex();
    if (current <= 0) {
      return;
    }

    const prevIndex = current - 1;
    this.currentIndex.set(prevIndex);
    this.isRestPhase.set(false);
    this.initTimesForCurrent();

    const baseElapsed = this.computeElapsedForIndex(prevIndex);
    this.globalElapsed.set(baseElapsed);

    if (this.isPlaying()) this.startCurrentStretch();
  }

  private wasPlayingBeforeInfo = false;

  protected showStepsDialog(): void {
    this.wasPlayingBeforeInfo = this.isPlaying();

    if (this.wasPlayingBeforeInfo) {
      this.pause();
    }
    const ref = this.dialogService.open(StepsInfo, {
      data: {
        stretch: this.currentStretch()?.stretch,
      },
      header: this.currentStretch()?.stretch.title,
      contentStyle: {
        height: '100%',
      },
      width: 'min(90%, 30rem)',
      closable: true,
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
    });
    ref?.onDestroy.subscribe(() => {
      if (this.wasPlayingBeforeInfo && !this.isSessionCompleted()) {
        this.play();
      }
    });
  }

  // Logic
  private startCurrentStretch(): void {
    const stretch = this.currentStretch();
    if (!stretch) return;

    this.isRestPhase.set(false);
    this.totalTime.set(stretch.duration);
    this.timeLeft.set(stretch.duration);

    this.scheduleTick();
  }

  private startRest(): void {
    const rest = this.restDurationSec();
    this.isRestPhase.set(true);
    this.totalTime.set(rest);
    this.timeLeft.set(rest);
    this.scheduleTick();
  }

  private initTimesForCurrent(): void {
    if (!this.currentStretch()) {
      this.totalTime.set(0);
      this.timeLeft.set(0);
      return;
    }

    this.isRestPhase.set(false);
    this.totalTime.set(this.currentStretch()!.duration);
    this.timeLeft.set(this.currentStretch()!.duration);
  }

  private scheduleTick(): void {
    this.clearTimer();
    if (!this.isPlaying()) return;

    this.timeoutId = setTimeout(() => {
      const remaining = this.timeLeft() - 1;

      const total = this.totalRoutineTimeSec();
      const newGlobal = Math.min(this.globalElapsed() + 1, total);
      this.globalElapsed.set(newGlobal);

      this.timeLeft.set(Math.max(remaining, 0));

      if (remaining <= 0) {
        const list = this.stretches();
        const isLast = this.currentIndex() === list.length - 1;

        if (this.isRestPhase()) {
          // descanso terminado -> empieza ejercicio
          this.playnote();
          this.isRestPhase.set(false);
          this.startCurrentStretch();
          return;
        }

        // ejercicio terminado
        this.playnote();

        if (isLast) {
          this.finishSession();
          return;
        }

        if (this.restDurationSec() > 0) {
          // ir al siguiente índice y entrar en descanso
          this.currentIndex.update((i) => i + 1);
          this.startRest();
        } else {
          this.next();
        }
      } else {
        this.scheduleTick();
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private finishSession(): void {
    this.isPlaying.set(false);
    this.isSessionCompleted.set(true);
    this.isRestPhase.set(false);
    this.clearTimer();

    this.showSessionSaveDialog();
  }

  private computeElapsedForIndex(index: number): number {
    const list = this.stretches();
    const rest = this.restDurationSec();
    if (!list.length) return 0;

    const safeIndex = Math.min(Math.max(index, 0), list.length - 1);

    const durationsBefore = list.slice(0, safeIndex).reduce((acc, s) => acc + s.duration, 0);

    const restCountBefore = rest > 0 ? safeIndex : 0;

    return durationsBefore + rest * restCountBefore;
  }

  // Utils
  formatTime(totalSeconds: number): string {
    const sec = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    const mm = m.toString().padStart(2, '0');
    const ss = s.toString().padStart(2, '0');
    return `${mm}:${ss}`;
  }

  private showSessionSaveDialog() {
    const ref = this.dialogService.open(SessionSave, {
      contentStyle: {
        height: '100%',
      },
      width: 'min(90%, 1000px)',
      height: 'min(90%, 700px)',
      closable: true,
      closeOnEscape: true,
      dismissableMask: true,
      draggable: false,
      data: {
        session: this.session() as Session,
        sessionTotalTime: this.totalRoutineTimeSec(),
      },
    });

    ref?.onClose.subscribe((result) => {
      this.reset();
      if (result.action === 'journal') {
        this.router.navigate([RoutePaths.journal]);
      } else {
        this.router.navigate([RoutePaths.home]);
      }
    });
  }
}
