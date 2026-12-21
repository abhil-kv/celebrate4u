import { describe, expect, it } from 'vitest';
import {
  completeRegistrationSchema,
  emailSchema,
  forgotPasswordSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../src';

const strong = 'Passw0rd!Passw0rd';

describe('registerSchema', () => {
  it('normalises the email', () => {
    expect(registerSchema.parse({ email: ' Asha@Example.COM ' }).email).toBe(
      'asha@example.com',
    );
  });

  it('only accepts an email (no password at this stage) and rejects unknown keys', () => {
    expect(registerSchema.safeParse({}).success).toBe(false);
    expect(registerSchema.safeParse({ email: 'a@b.co', password: strong }).success).toBe(
      false,
    );
    expect(registerSchema.safeParse({ email: 'a@b.co', plan: 'premium' }).success).toBe(
      false,
    );
  });
});

describe('completeRegistrationSchema', () => {
  const valid = { registrationToken: 'abc', password: strong, confirmPassword: strong };

  it('accepts a matching strong password', () => {
    expect(completeRegistrationSchema.safeParse(valid).success).toBe(true);
  });

  it('requires confirmPassword to match password', () => {
    const r = completeRegistrationSchema.safeParse({
      ...valid,
      confirmPassword: 'x' + strong,
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]).toMatchObject({
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
  });

  it('requires the token and rejects unknown keys', () => {
    expect(
      completeRegistrationSchema.safeParse({ password: strong, confirmPassword: strong })
        .success,
    ).toBe(false);
    expect(
      completeRegistrationSchema.safeParse({ ...valid, plan: 'premium' }).success,
    ).toBe(false);
  });
});

describe('verify / resend / forgot / reset schemas', () => {
  it('require their fields', () => {
    expect(verifyEmailSchema.safeParse({ token: 'abc' }).success).toBe(true);
    expect(verifyEmailSchema.safeParse({ token: '' }).success).toBe(false);
    expect(verifyEmailSchema.safeParse({}).success).toBe(false);
    expect(resendVerificationSchema.safeParse({ email: 'a@b.co' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: 'nope' }).success).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        token: 't',
        password: strong,
        confirmPassword: strong,
      }).success,
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({
        token: 't',
        password: strong,
        confirmPassword: 'no',
      }).success,
    ).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('accepts a strong password', () => {
    expect(passwordSchema.safeParse(strong).success).toBe(true);
  });

  it('allows passwords longer than the old bcrypt 72-byte limit', () => {
    expect(passwordSchema.safeParse('Aa1!' + 'a'.repeat(100)).success).toBe(true);
  });

  it.each([
    ['too short', 'Pw0rd!aaaaa', 'at least 12'],
    ['no capital letter', 'passw0rd!passw0rd', 'capital letter'],
    ['no number', 'Password!Password', 'number'],
    ['no special character', 'Passw0rdPassw0rd', 'special character'],
    ['only letters/digits/space', 'Passw0rd Passw0rd', 'special character'],
    ['too long', 'Aa1!' + 'a'.repeat(130), 'at most 128'],
  ])('rejects: %s', (_label, password, fragment) => {
    const r = passwordSchema.safeParse(password);
    expect(r.success).toBe(false);
    if (!r.success)
      expect(r.error.issues.map((i) => i.message).join()).toContain(fragment);
  });
});

describe('emailSchema', () => {
  it.each(['a@b.co', 'first.last+tag@sub.example.com', 'USER_1@Example.IO'])(
    'accepts %s',
    (email) => {
      expect(emailSchema.safeParse(email).success).toBe(true);
    },
  );

  it.each([
    'plain',
    'no-at.example.com',
    '@example.com',
    'a@',
    'a@example',
    'a@example.c',
    'a@-example.com',
    'a@example-.com',
    'a..b@example.com',
    '.a@example.com',
    'a b@example.com',
    'a@exa mple.com',
    'a@example..com',
  ])('rejects %s', (email) => {
    expect(emailSchema.safeParse(email).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('does not enforce the password complexity policy', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
  });

  it('validates email format', () => {
    expect(loginSchema.safeParse({ email: 'bad', password: 'x' }).success).toBe(false);
  });
});
