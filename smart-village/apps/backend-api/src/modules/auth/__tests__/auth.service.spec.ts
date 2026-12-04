import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

jest.mock('argon2', () => ({
  verify: jest.fn(),
  hash: jest.fn(),
}));

import * as argon2 from 'argon2';
import { AuthService } from '../auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: { sign: jest.Mock; verify: jest.Mock };
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    jest.clearAllMocks();
    jwtService = { sign: jest.fn(), verify: jest.fn() };
    configService = { get: jest.fn().mockReturnValue('test-secret') };

    (prisma.user.findFirst as jest.Mock).mockReset();
    (prisma.user.findUnique as jest.Mock).mockReset();
    (prisma.user.update as jest.Mock).mockReset();
    (prisma.user.create as jest.Mock).mockReset();
    (prisma.refreshToken.findFirst as jest.Mock).mockReset();
    (prisma.refreshToken.updateMany as jest.Mock).mockReset();
    (prisma.refreshToken.create as jest.Mock).mockReset();
    (prisma.auditLog.create as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    (argon2.verify as jest.Mock).mockReset();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should throw UnauthorizedException if user not found', async () => {
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(
        service.validateUser('nonexistent@desa.id', 'password123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      (prisma.user.findFirst as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: 'test@desa.id',
        phone: '08123456789',
        password: '$2b$10$hashedpassword',
        name: 'Test User',
        isActive: true,
        role: { id: 'role-1', name: 'Admin', slug: 'admin', permissions: [] },
      });
      (argon2.verify as jest.Mock).mockResolvedValue(false);
      await expect(
        service.validateUser('test@desa.id', 'wrongpassword'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if account is disabled', async () => {
      (prisma.user.findFirst as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: 'test@desa.id',
        phone: '08123456789',
        password: '$2b$10$hashedpassword',
        name: 'Test User',
        isActive: false,
        role: { id: 'role-1', name: 'Admin', slug: 'admin', permissions: [] },
      });
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      await expect(
        service.validateUser('test@desa.id', 'password123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should return user without password on success', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@desa.id',
        phone: '08123456789',
        password: '$2b$10$hashedpassword',
        name: 'Test User',
        isActive: true,
        role: { id: 'role-1', name: 'Admin', slug: 'admin', permissions: [] },
        lastLoginAt: null,
      };
      (prisma.user.findFirst as jest.Mock).mockResolvedValue(mockUser);
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      (prisma.user.update as jest.Mock).mockResolvedValue({});

      const result = await service.validateUser('test@desa.id', 'password123');
      expect(result.email).toBe('test@desa.id');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { lastLoginAt: expect.any(Date) },
      });
    });
  });

  describe('login', () => {
    it('should return access and refresh tokens', async () => {
      jwtService.sign.mockReturnValue('access-token');
      (prisma.refreshToken.create as jest.Mock).mockResolvedValue({});
      (prisma.auditLog.create as jest.Mock).mockResolvedValue({});

      const result = await service.login({
        id: 'user-1',
        email: 'test@desa.id',
        phone: '08123456789',
        name: 'Test User',
        role: { id: 'role-1', name: 'Admin', slug: 'admin', permissions: [] },
      });
      expect(result.success).toBe(true);
      expect(result.data.accessToken).toBe('access-token');
      expect(result.data.refreshToken).toBe('access-token');
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          action: 'LOGIN',
          resource: 'auth',
          resourceId: 'user-1',
          details: expect.any(String),
        },
      });
    });
  });

  describe('refreshToken', () => {
    it('should throw if refresh token is invalid', async () => {
      jwtService.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });
      await expect(service.refreshToken('invalid-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw if stored token not found', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-1' });
      (prisma.refreshToken.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(service.refreshToken('token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should return new access token on success', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-1' });
      (prisma.refreshToken.findFirst as jest.Mock).mockResolvedValue({
        token: 'token',
        userId: 'user-1',
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: 'test@desa.id',
        phone: '08123456789',
        name: 'Test User',
        isActive: true,
        role: { id: 'role-1', name: 'Admin', slug: 'admin', permissions: [] },
      });
      jwtService.sign.mockReturnValue('new-access-token');

      const result = await service.refreshToken('token');
      expect(result.success).toBe(true);
      expect(result.data.accessToken).toBe('new-access-token');
    });
  });

  describe('logout', () => {
    it('should revoke refresh token', async () => {
      (prisma.refreshToken.updateMany as jest.Mock).mockResolvedValue({});
      const result = await service.logout('token');
      expect(result.success).toBe(true);
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { token: 'token' },
        data: { revoked: true },
      });
    });
  });
});
