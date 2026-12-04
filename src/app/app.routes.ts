import { Routes } from '@angular/router';
import { Explorar } from './pages/explorar/explorar';
import { Tableros } from './pages/tableros/tableros';
import { TableroDetalle } from './pages/tablero-detalle/tablero-detalle';

export const routes: Routes = [
  { path: '', redirectTo: 'explorar', pathMatch: 'full' },
  { path: 'explorar', component: Explorar },
  { path: 'tableros', component: Tableros },
  { path: 'tableros/:id', component: TableroDetalle },
  { path: '**', redirectTo: 'explorar' },
];
