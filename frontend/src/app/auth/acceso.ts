import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from './auth.service';

/** Formulario compartido por el inicio de sesión y el registro. */
@Component({
  selector: 'app-acceso',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './acceso.html',
})
export class Acceso {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly esRegistro = inject(ActivatedRoute).snapshot.data['registro'] === true;
  protected readonly enviando = signal(false);
  protected readonly error = signal('');

  protected readonly formulario = this.fb.group({
    nombre: ['', this.esRegistro ? [Validators.required, Validators.maxLength(80)] : []],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      this.esRegistro
        ? [Validators.required, Validators.minLength(8), Validators.maxLength(72)]
        : [Validators.required],
    ],
  });

  protected invalido(campo: 'nombre' | 'email' | 'password'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && control.touched;
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    const { nombre, email, password } = this.formulario.getRawValue();
    const peticion = this.esRegistro
      ? this.auth.registrar({ nombre, email, password })
      : this.auth.iniciarSesion({ email, password });

    peticion.subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(mensajeDe(e));
      },
    });
  }
}

function mensajeDe(error: HttpErrorResponse): string {
  switch (error.status) {
    case 400:
      return 'Revisa los datos ingresados.';
    case 401:
      return 'Correo o contraseña incorrectos.';
    case 409:
      return 'Ya existe una cuenta con ese correo.';
    default:
      return 'No fue posible conectar con el servidor. Intenta de nuevo.';
  }
}
