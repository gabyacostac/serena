import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavbarService } from '@core/services/navbar.service';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';
import { MessageService } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'app-profile',
  imports: [ButtonModule, AvatarModule, InputText, FormsModule],
  templateUrl: './profile.html',
})
export default class Profile {
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly navbarService = inject(NavbarService);

  protected user = computed(() => this.authService.session()?.user);

  protected displayName = computed(() => this.authService.displayName());
  protected newDisplayName = signal('');
  protected editMode = false;

  async signOut(event: Event) {
    this.authService.confirmSignOut(event!);
  }
  constructor() {
    effect(() => {
      this.navbarService.sectionTitle.set('Perfil');
    });
    effect(() => {
      this.navbarService.breadcrumbItems.set([
        {
          label: 'Perfil',
          routerLink: [RoutePaths.profile],
          icon: 'pi pi-user',
        },
      ]);
    });
  }

  toggleEditMode() {
    if (!this.editMode) {
      this.newDisplayName.set(this.authService.displayName() || '');
    }
    this.editMode = !this.editMode;
  }

  onUpdateDisplayName() {
    if (!this.newDisplayName().trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Atención',
        detail: 'El nombre no puede estar vacío',
        life: 3000,
      });
      return;
    }

    this.authService.updateDisplayName(this.newDisplayName()).subscribe({
      next: ({ error }) => {
        if (!error) {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Se ha actualizado el nombre',
            life: 3000,
          });
          this.newDisplayName.set('');
          this.editMode = false;
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.message || 'Error al actualizar el nombre',
            life: 3000,
          });
        }
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Ha ocurrido un error inesperado',
          life: 3000,
        });
      },
    });
  }
}
