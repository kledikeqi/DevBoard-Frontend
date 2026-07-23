import { CustomValidators } from './validators';

describe('CustomValidators', () => {
  describe('noWhitespace', () => {
    const validator = CustomValidators.noWhitespace();

    it('should return null for valid input', () => {
      const control = { value: 'Hello' } as any;
      expect(validator(control)).toBeNull();
    });

    it('should return error for whitespace only', () => {
      const control = { value: '   ' } as any;
      expect(validator(control)).toBeTruthy();
    });

    it('should return null for empty', () => {
      const control = { value: '' } as any;
      expect(validator(control)).toBeNull();
    });
  });

  describe('passwordStrength', () => {
    const validator = CustomValidators.passwordStrength();

    it('should return null for strong password', () => {
      const control = { value: 'Abc123' } as any;
      expect(validator(control)).toBeNull();
    });

    it('should return error for weak password', () => {
      const control = { value: 'alllowercase' } as any;
      expect(validator(control)).toBeTruthy();
    });

    it('should return null for empty', () => {
      const control = { value: '' } as any;
      expect(validator(control)).toBeNull();
    });
  });

  describe('matchFields', () => {
    const validator = CustomValidators.matchFields('password', 'confirmPassword');

    it('should return null when fields match', () => {
      const control = {
        get: (name: string) => ({ value: name === 'password' ? 'abc' : 'abc' }),
      } as any;
      expect(validator(control)).toBeNull();
    });

    it('should return error when fields differ', () => {
      const control = {
        get: (name: string) => ({ value: name === 'password' ? 'abc' : 'xyz' }),
      } as any;
      expect(validator(control)).toBeTruthy();
    });
  });
});
