import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
}

interface Sesion {
  token: string;
  usuario: Usuario;
}

const CLAVE = 'control-gastos.sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly sesion = signal<Sesion | null>(leerSesion());

  usuario(): Usuario | null {
    return this.sesion()?.usuario ?? null;
  }

  token(): string | null {
    return this.sesion()?.token ?? null;
  }

  registrar(datos: { nombre: string; email: string; password: string }): Observable<Sesion> {
    return this.http
      .post<Sesion>('/api/auth/registro', datos)
      .pipe(tap((sesion) => this.guardar(sesion)));
  }

  iniciarSesion(datos: { email: string; password: string }): Observable<Sesion> {
    return this.http
      .post<Sesion>('/api/auth/login', datos)
      .pipe(tap((sesion) => this.guardar(sesion)));
  }

  cerrarSesion(): void {
    localStorage.removeItem(CLAVE);
    this.sesion.set(null);
    void this.router.navigateByUrl('/login');
  }

  private guardar(sesion: Sesion): void {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
    this.sesion.set(sesion);
  }
}

function leerSesion(): Sesion | null {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
  } catch {
    return null;
  }
}
