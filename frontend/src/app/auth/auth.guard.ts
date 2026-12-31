import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';

export const conSesion: CanActivateFn = () =>
  inject(AuthService).token() ? true : inject(Router).parseUrl('/login');

export const sinSesion: CanActivateFn = () =>
  inject(AuthService).token() ? inject(Router).parseUrl('/') : true;

/** Agrega el token a las peticiones y cierra la sesión si el servidor lo rechaza. */
export const tokenInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const auth = inject(AuthService);
  const token = auth.token();
  const esPublica = ['/api/auth/login', '/api/auth/registro'].includes(peticion.url);
  if (!token || esPublica) {
    return siguiente(peticion);
  }
  return siguiente(peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.cerrarSesion();
      }
      return throwError(() => error);
    }),
  );
};
