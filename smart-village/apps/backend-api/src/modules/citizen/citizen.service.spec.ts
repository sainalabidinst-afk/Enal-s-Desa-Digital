import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { CitizenService } from './citizen.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;
import { Gender } from '../../shared/enums/citizen.enum';

describe('CitizenService', () => {
  let service: CitizenService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.citizen.findFirst as jest.Mock).mockReset();
    (prisma.citizen.findMany as jest.Mock).mockReset();
    (prisma.citizen.count as jest.Mock).mockReset();
    (prisma.citizen.create as jest.Mock).mockReset();
    (prisma.citizen.update as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [CitizenService],
    }).compile();

    service = module.get<CitizenService>(CitizenService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create citizen successfully', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.citizen.create as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
        gender: Gender.LAKI_LAKI,
        address: 'Jl. Desa No. 1',
        rt: '001',
        rw: '001',
        religion: 'Islam',
        isAlive: true,
        villageId: 'village-1',
        familyCardId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      });
      const result = await service.create({
        nik: '3201010101010001',
        name: 'Budi Santoso',
        dateOfBirth: '1990-01-01',
        gender: Gender.LAKI_LAKI,
        address: 'Jl. Desa No. 1',
        rt: '001',
        rw: '001',
        religion: 'Islam',
        villageId: 'village-1',
      });
      expect(result.success).toBe(true);
      expect(result.message).toBe('Citizen created successfully');
    });

    it('should throw ConflictException if NIK exists', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
      });
      await expect(
        service.create({
          nik: '3201010101010001',
          name: 'Budi Santoso',
          dateOfBirth: '1990-01-01',
          gender: Gender.LAKI_LAKI,
          address: 'Jl. Desa No. 1',
          rt: '001',
          rw: '001',
          religion: 'Islam',
          villageId: 'village-1',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return paginated citizens', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([
        [{ id: 'citizen-1', nik: '3201010101010001', name: 'Budi Santoso' }],
        1,
      ]);
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return citizen by id', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
      });
      const result = await service.findOne('citizen-1');
      expect(result.success).toBe(true);
      expect(result.data.nik).toBe('3201010101010001');
    });

    it('should throw NotFoundException if citizen not found', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByNIK', () => {
    it('should return citizen by NIK', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
      });
      const result = await service.findByNIK('3201010101010001');
      expect(result.data.nik).toBe('3201010101010001');
    });
  });

  describe('update', () => {
    it('should update citizen', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
      });
      (prisma.citizen.update as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Updated',
      });
      const result = await service.update('citizen-1', { name: 'Updated' });
      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should soft delete citizen', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
      });
      (prisma.citizen.update as jest.Mock).mockResolvedValue({});
      const result = await service.remove('citizen-1');
      expect(result.success).toBe(true);
      expect(prisma.citizen.update).toHaveBeenCalledWith({
        where: { id: 'citizen-1' },
        data: { deletedAt: expect.any(Date) },
      });
    });
  });

  describe('getStats', () => {
    it('should return citizen statistics', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([100, 50, 50]);
      (prisma.citizen.count as jest.Mock).mockResolvedValue(30);
      const result = await service.getStats();
      expect(result.success).toBe(true);
      expect(result.data.total).toBe(100);
      expect(result.data.male).toBe(50);
      expect(result.data.female).toBe(50);
      expect(result.data.productive).toBe(30);
    });
  });
});
