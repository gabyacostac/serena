import { Component, effect, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { RoutePaths } from '@shared/constants/routes.constants';

import { AuthService } from '@shared/services/auth.service';

import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, ToastModule, ButtonModule, InputTextModule, Message],
  templateUrl: './register.html',
})
export default class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly navbarService = inject(NavbarService);
  private formBuilder = inject(FormBuilder);
  private messageService = inject(MessageService);

  constructor() {
    effect(() => {
      this.navbarService.sectionTitle.set('Registro');
    });
    effect(() => {
      this.navbarService.breadcrumbItems.set([
        {
          label: 'Registro',
          routerLink: [RoutePaths.register],
          icon: 'pi pi-key',
        },
      ]);
    });
  }

  private passwordsMatchValidator = (group: AbstractControl) => {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
  };

  signUpForm = this.formBuilder.group(
    {
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.passwordsMatchValidator },
  );

  get name() {
    return this.signUpForm.get('name');
  }

  get email() {
    return this.signUpForm.get('email');
  }

  get password() {
    return this.signUpForm.get('password');
  }

  get confirmPassword() {
    return this.signUpForm.get('confirmPassword');
  }

  async signUpWithEmail() {
    if (this.signUpForm.valid) {
      const { name, email, password } = this.signUpForm.value;
      const { error } = await this.authService.signUpWithEmail({
        name: name!,
        email: email!,
        password: password!,
      });
      if (error) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: error.message });
      } else {
        this.messageService.add({
          severity: 'info',
          summary: 'Info',
          detail: '¡Revisa tu email para verificar tu correo e iniciar sesión!',
        });
        this.router.navigate([RoutePaths.auth, RoutePaths.login], {
          state: { email: email },
        });
      }
    }
  }

  navigateToLogin() {
    this.router.navigate([RoutePaths.auth, RoutePaths.login]);
  }
}
