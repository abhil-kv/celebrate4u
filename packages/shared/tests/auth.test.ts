import { describe, expect, it } from 'vitest';
import { emailSchema, loginSchema, passwordSchema, registerSchema } from '../src';

const valid = {
  name: 'Asha',
  email: 'asha@example.com',
  password: 'Passw0rd!',
  confirmPassword: 'Passw0rd!',
};

describe('registerSchema', () => {
  it('normalises email and trims name', () => {
    const r = registerSchema.parse({
      ...valid,
      name: '  Asha ',
      email: ' Asha@Example.COM ',
    });
    expect(r.email).toBe('asha@example.com');
    expect(r.name).toBe('Asha');
  });

  it('requires confirmPassword to match password', () => {
    const r = registerSchema.safeParse({ ...valid, confirmPassword: 'Passw0rd?' });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]).toMatchObject({
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
  });

  it('requires confirmPassword to be present', () => {
    const rest: Partial<typeof valid> = { ...valid };
    delete rest.confirmPassword;
    expect(registerSchema.safeParse(rest).success).toBe(false);
  });

  it('rejects unknown keys', () => {
    expect(registerSchema.safeParse({ ...valid, plan: 'premium' }).success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('accepts a strong password', () => {
    expect(passwordSchema.safeParse('Passw0rd!').success).toBe(true);
  });

  it.each([
    ['too short', 'Pw0rd!a', 'at least 8'],
    ['no capital letter', 'passw0rd!', 'capital letter'],
    ['no number', 'Password!', 'number'],
    ['no special character', 'Passw0rdd', 'special character'],
    ['only letters/digits/space', 'Passw0rd d', 'special character'],
    ['too long', 'Aa1!' + 'a'.repeat(70), 'at most 72'],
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
