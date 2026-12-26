import { ArgumentMetadata, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/auth.dto';
import { MailService } from '../mail/mail.service';
import { User } from '../entities/user.entity';
import { KhachHang } from '../entities/khach-hang.entity';
import { UserRole } from '../common/enums/user-role.enum';

describe('AuthService', () => {
  let service: AuthService;
  let alice: Partial<User>;
  const mail = { sendPasswordReset: jest.fn() };
  const users = {
    findOne: jest.fn(),
    create: jest.fn((user: Partial<User>) => user),
    save: jest.fn((user: Partial<User>) => Promise.resolve(user)),
  };
  const customers = {
    create: jest.fn((customer: Partial<KhachHang>) => customer),
    save: jest.fn((customer: Partial<KhachHang>) =>
      Promise.resolve(Object.assign(customer, { MaKhachHang: 1 })),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mail.sendPasswordReset.mockResolvedValue(undefined);
    alice = {
      id: 1,
      email: 'alice@example.com',
      password: await bcrypt.hash('old-password', 4),
      refresh_token: 'session',
    };
    users.findOne.mockImplementation(
      ({ where }: { where: Partial<User> | Partial<User>[] }) =>
        Promise.resolve(
          !Array.isArray(where) && where.email === alice.email ? alice : null,
        ),
    );

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: users },
        { provide: getRepositoryToken(KhachHang), useValue: customers },
        { provide: MailService, useValue: mail },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('jwt') },
        },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  const requestToken = async (): Promise<string> => {
    await service.forgotPassword({ email: 'alice@example.com' });
    const calls = mail.sendPasswordReset.mock.calls as [string, string][];
    return calls[calls.length - 1][1];
  };

  describe('forgotPassword', () => {
    it('gives the same answer for known and unknown emails', async () => {
      const known = await service.forgotPassword({
        email: 'alice@example.com',
      });
      const unknown = await service.forgotPassword({
        email: 'nobody@example.com',
      });

      expect(Object.keys(known)).toEqual(['message']);
      expect(known).toEqual(unknown);
    });

    it('sends the token only to the account email', async () => {
      const token = await requestToken();

      expect(mail.sendPasswordReset).toHaveBeenCalledTimes(1);
      expect(mail.sendPasswordReset).toHaveBeenCalledWith(
        'alice@example.com',
        token,
      );
      expect(alice.reset_token).not.toBe(token);
    });

    it('still answers normally when the mail server fails', async () => {
      mail.sendPasswordReset.mockRejectedValue(new Error('SMTP down'));
      jest.spyOn(service['logger'], 'error').mockImplementation();

      await expect(
        service.forgotPassword({ email: 'alice@example.com' }),
      ).resolves.toHaveProperty('message');
    });
  });

  describe('resetPassword', () => {
    const reset = (token: string) =>
      service.resetPassword({
        email: 'alice@example.com',
        token,
        newPassword: 'new-password',
      });

    it('changes the password once and ends open sessions', async () => {
      const token = await requestToken();
      await reset(token);

      expect(await bcrypt.compare('new-password', alice.password!)).toBe(true);
      expect(alice.refresh_token).toBeNull();
      await expect(reset(token)).rejects.toThrow();
    });

    it('rejects a wrong token', async () => {
      await requestToken();
      await expect(reset('wrong')).rejects.toThrow();
    });

    it('rejects an expired token', async () => {
      const token = await requestToken();
      alice.reset_token_expires = new Date(Date.now() - 1000);
      await expect(reset(token)).rejects.toThrow();
    });
  });

  describe('register', () => {
    const body = {
      email: 'eve@example.com',
      username: 'eve',
      password: 'secret1',
      role: UserRole.ADMIN,
    };

    it('rejects a role in the request', async () => {
      const pipe = new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      });
      const metadata: ArgumentMetadata = {
        type: 'body',
        metatype: RegisterDto,
      };
      await expect(pipe.transform(body, metadata)).rejects.toThrow();
    });

    it('always creates a customer', async () => {
      const result = await service.register(body);
      expect(result.user.role).toBe(UserRole.CUSTOMER);
    });
  });
});
