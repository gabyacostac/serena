import { Component, effect, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { NavbarService } from '@core/services/navbar.service';
import { RoutePaths } from '@shared/constants/routes.constants';
import { AuthService } from '@shared/services/auth.service';

import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputTextModule, ButtonModule, ToastModule, Message],
  templateUrl: './login.html',
})
export default class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly navbarService = inject(NavbarService);
  private formBuilder = inject(FormBuilder);
  private messageService = inject(MessageService);

  constructor() {
    effect(() => {
      this.navbarService.sectionTitle.set('Inicia sesión');
    });
    effect(() => {
      this.navbarService.breadcrumbItems.set([
        {
          label: 'Inicia sesión',
          routerLink: [RoutePaths.register],
          icon: 'pi pi-key',
        },
      ]);
    });
  }

  loginForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  async signInWithEmail() {
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;
      const { error } = await this.authService.signInWithEmail({
        email: email!,
        password: password!,
      });
      if (error) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: error.message });
      } else {
        this.messageService.add({
          severity: 'success',
          summary: 'Sesión iniciada',
          detail: '¡Has iniciado sesión correctamente!',
        });

        const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'];
        const navigateTo = returnUrl ? [returnUrl] : [RoutePaths.home];

        this.router.navigate(navigateTo);
      }
    }
  }

  navigateToSignup() {
    this.router.navigate([RoutePaths.auth, RoutePaths.register]);
  }
}
