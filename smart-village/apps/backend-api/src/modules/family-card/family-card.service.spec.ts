import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { FamilyCardService } from './family-card.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

describe('FamilyCardService', () => {
  let service: FamilyCardService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.familyCard.findFirst as jest.Mock).mockReset();
    (prisma.familyCard.findMany as jest.Mock).mockReset();
    (prisma.familyCard.count as jest.Mock).mockReset();
    (prisma.familyCard.create as jest.Mock).mockReset();
    (prisma.familyCard.update as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [FamilyCardService],
    }).compile();

    service = module.get<FamilyCardService>(FamilyCardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated family cards', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([
        [{ id: 'familycard-1', nkk: '3201010101010001', headName: 'Budi Santoso' }],
        1,
      ]);
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return family card by id', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
      });
      const result = await service.findOne('familycard-1');
      expect(result.success).toBe(true);
      expect(result.data.nkk).toBe('3201010101010001');
    });

    it('should throw NotFoundException if not found', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByNKK', () => {
    it('should return family card by NKK', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
      });
      const result = await service.findByNKK('3201010101010001');
      expect(result.data.nkk).toBe('3201010101010001');
    });
  });

  describe('create', () => {
    it('should create family card', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.familyCard.create as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
      });
      const result = await service.create({
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
        address: 'Jl. Desa No. 1',
        rt: '001',
        rw: '001',
        villageId: 'village-1',
      });
      expect(result.success).toBe(true);
      expect(result.message).toBe('Family card created');
    });

    it('should throw ConflictException if NKK exists', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
      });
      await expect(
        service.create({
          nkk: '3201010101010001',
          headName: 'Budi Santoso',
          address: 'Jl. Desa No. 1',
          rt: '001',
          rw: '001',
          villageId: 'village-1',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should update family card', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
      });
      (prisma.familyCard.update as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Updated',
      });
      const result = await service.update('familycard-1', {
        headName: 'Updated',
      });
      expect(result.success).toBe(true);
      expect(result.data.headName).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should soft delete family card', async () => {
      (prisma.familyCard.findFirst as jest.Mock).mockResolvedValue({
        id: 'familycard-1',
        nkk: '3201010101010001',
        headName: 'Budi Santoso',
      });
      (prisma.familyCard.update as jest.Mock).mockResolvedValue({});
      const result = await service.remove('familycard-1');
      expect(result.success).toBe(true);
    });
  });
});
