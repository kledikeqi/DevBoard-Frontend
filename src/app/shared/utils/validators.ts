import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {
  static noWhitespace(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value && control.value.trim().length === 0) {
        return { whitespace: 'Value cannot be empty or whitespace' };
      }
      return null;
    };
  }

  static maxLength(max: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value && control.value.length > max) {
        return { maxLength: `Maximum length is ${max} characters` };
      }
      return null;
    };
  }

  static passwordStrength(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const hasUpperCase = /[A-Z]/.test(control.value);
      const hasLowerCase = /[a-z]/.test(control.value);
      const hasNumber = /[0-9]/.test(control.value);
      const valid = hasUpperCase && hasLowerCase && hasNumber;
      return valid ? null : { passwordStrength: 'Must contain uppercase, lowercase, and number' };
    };
  }

  static matchFields(sourceField: string, targetField: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const source = control.get(sourceField);
      const target = control.get(targetField);
      if (!source || !target) return null;
      return source.value === target.value ? null : { fieldMismatch: 'Fields do not match' };
    };
  }
}
