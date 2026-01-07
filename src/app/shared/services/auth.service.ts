import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { RoutePaths } from '@shared/constants/routes.constants';
import { LoginPayload, SignupPayload, UpdateUserResponse } from '@shared/types';
import { Session, SupabaseClient } from '@supabase/supabase-js';
import { ConfirmationService, MessageService } from 'primeng/api';
import { from, Observable, tap } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly supabaseService = inject(SupabaseService);
  private readonly supabase: SupabaseClient = this.supabaseService.client;

  readonly session = signal<Session | null>(null);
  readonly isLoggedIn = computed(() => this.session() !== null);

  constructor() {
    this.supabase.auth.getSession().then(({ data }) => {
      this.session.set(data.session);
    });

    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.session.set(session);
    });
  }

  async isAuthenticatedAsync(): Promise<boolean> {
    const { data } = await this.supabase.auth.getSession();
    return data.session !== null;
  }

  async signInWithEmail(payload: LoginPayload) {
    return await this.supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });
  }

  async signUpWithEmail(payload: SignupPayload) {
    return await this.supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          displayName: payload.name,
        },
      },
    });
  }

  readonly displayName = computed(
    () => this.session()?.user?.user_metadata?.['displayName'] as string | undefined,
  );

  updateDisplayName(newDisplayName: string): Observable<UpdateUserResponse> {
    return from(
      this.supabase.auth.updateUser({
        data: {
          displayName: newDisplayName,
        },
      }),
    ).pipe(
      tap(({ data, error }) => {
        if (!error && data.user) {
          this.session.update((current) => (current ? { ...current, user: data.user } : null));
        }
      }),
    );
  }

  async getUser() {
    return await this.supabase.auth.getUser();
  }

  async signOut() {
    return await this.supabase.auth.signOut().then(() => {
      this.router.navigate([RoutePaths.home]);
    });
  }

  confirmSignOut(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      header: 'Confirmar cierre de sesión',
      message: '¿Seguro que desea cerrar sesión?',
      closable: true,
      closeOnEscape: true,
      icon: 'pi pi-exclamation-circle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Salir',
      },
      accept: () => {
        this.signOut();
        this.messageService.add({
          severity: 'info',
          summary: 'Sesión cerrada',
          detail: 'Se ha cerrado la sesión correctamente',
          life: 3000,
        });
      },
    });
  }
}
