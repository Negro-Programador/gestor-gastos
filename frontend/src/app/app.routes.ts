import { Routes } from '@angular/router';

import { Acceso } from './auth/acceso';
import { conSesion, sinSesion } from './auth/auth.guard';
import { Categorias } from './gastos/categorias';
import { MovimientoForm } from './gastos/movimiento-form';
import { Movimientos } from './gastos/movimientos';
import { Presupuestos } from './gastos/presupuestos';
import { Inicio } from './inicio';
import { Plantilla } from './plantilla';

export const routes: Routes = [
  { path: 'login', component: Acceso, canActivate: [sinSesion] },
  { path: 'registro', component: Acceso, canActivate: [sinSesion], data: { registro: true } },
  {
    path: '',
    component: Plantilla,
    canActivate: [conSesion],
    children: [
      { path: '', component: Inicio },
      { path: 'movimientos', component: Movimientos },
      { path: 'movimientos/nuevo', component: MovimientoForm },
      { path: 'movimientos/:id', component: MovimientoForm },
      { path: 'categorias', component: Categorias },
      { path: 'presupuestos', component: Presupuestos },
    ],
  },
  { path: '**', redirectTo: '' },
];
