import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function validYear(min = 1888): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;

    const year = Number(value);
    const max = new Date().getFullYear();
    if (!Number.isInteger(year) || year < min || year > max) {
      return { invalidYear: { min, max } };
    }
    return null;
  };
}