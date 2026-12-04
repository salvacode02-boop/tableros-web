import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TablerosService } from '../../services/tableros';

export function nombreValido(control: AbstractControl<string | null>): ValidationErrors | null {
  const largo = (control.value ?? '').trim().length;
  if (largo === 0) {
    return { requerido: true };
  }
  if (largo < 3) {
    return { muyCorto: { minimo: 3, actual: largo } };
  }
  if (largo > 60) {
    return { muyLargo: { maximo: 60, actual: largo } };
  }
  return null;
}

@Component({
  selector: 'app-tableros',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './tableros.html',
  styleUrl: './tableros.css',
})
export class Tableros {
  protected readonly tablerosService = inject(TablerosService);

  protected readonly mensaje = signal('');

  protected readonly formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [nombreValido] }),
    descripcion: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(200)],
    }),
  });

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensaje.set('');
      return;
    }

    const { nombre, descripcion } = this.formulario.getRawValue();
    const nuevo = this.tablerosService.crear(nombre, descripcion);
    this.formulario.reset();
    this.mensaje.set(`Tablero "${nuevo.nombre}" creado.`);
  }
}
