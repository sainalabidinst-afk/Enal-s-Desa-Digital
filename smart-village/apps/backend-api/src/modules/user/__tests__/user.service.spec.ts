import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { UserService } from '../user.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.user.findMany as jest.Mock).mockReset();
    (prisma.user.findUnique as jest.Mock).mockReset();
    (prisma.user.create as jest.Mock).mockReset();
    (prisma.user.update as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return users list', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'Admin Desa',
        email: 'admin@desa.id',
        phone: '08123456789',
        isActive: true,
        createdAt: new Date(),
      };
      (prisma.user.findMany as jest.Mock).mockResolvedValue([mockUser]);
      const result = await service.findAll();
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Admin Desa');
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'Admin Desa',
        email: 'admin@desa.id',
        phone: '08123456789',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      const result = await service.findOne('user-1');
      expect(result.id).toBe('user-1');
    });

    it('should throw NotFoundException if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create user and return without password', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'New User',
        email: 'new@desa.id',
        phone: '08123456789',
        isActive: true,
        createdAt: new Date(),
      };
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);
      const result = await service.create({
        name: 'New User',
        email: 'new@desa.id',
        phone: '08123456789',
        password: 'hashed',
        roleId: 'role-1',
      });
      expect(result.name).toBe('New User');
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          name: 'New User',
          email: 'new@desa.id',
          phone: '08123456789',
          password: 'hashed',
          roleId: 'role-1',
        },
        select: expect.any(Object),
      });
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      (prisma.user.update as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Updated',
        email: 'admin@desa.id',
        phone: '08123456789',
        isActive: true,
        createdAt: new Date(),
      });
      const result = await service.update('user-1', { name: 'Updated' });
      expect(result.name).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should soft delete user', async () => {
      (prisma.user.update as jest.Mock).mockResolvedValue({});
      const result = await service.remove('user-1');
      expect(result.success).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { deletedAt: expect.any(Date) },
      });
    });
  });
});
