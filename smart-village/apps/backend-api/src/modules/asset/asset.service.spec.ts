import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { AssetService } from './asset.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

describe('AssetService', () => {
  let service: AssetService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.asset.findFirst as jest.Mock).mockReset();
    (prisma.asset.findMany as jest.Mock).mockReset();
    (prisma.asset.count as jest.Mock).mockReset();
    (prisma.asset.create as jest.Mock).mockReset();
    (prisma.asset.update as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [AssetService],
    }).compile();

    service = module.get<AssetService>(AssetService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create asset successfully', async () => {
      (prisma.asset.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.asset.create as jest.Mock).mockResolvedValue({
        id: 'asset-1',
        code: 'AST-001',
        name: 'Laptop',
        category: 'Elektronik',
        condition: 'BAI',
        villageId: 'village-1',
      });
      const result = await service.create({
        villageId: 'village-1',
        code: 'AST-001',
        name: 'Laptop',
        category: 'Elektronik',
        condition: 'BAI',
      });
      expect(result.success).toBe(true);
      expect(result.message).toBe('Asset created successfully');
    });

    it('should throw BadRequestException if code exists', async () => {
      (prisma.asset.findFirst as jest.Mock).mockResolvedValue({
        id: 'asset-1',
        code: 'AST-001',
        name: 'Laptop',
      });
      await expect(
        service.create({
          villageId: 'village-1',
          code: 'AST-001',
          name: 'Laptop',
          category: 'Elektronik',
          condition: 'BAI',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return paginated assets', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([
        [{ id: 'asset-1', code: 'AST-001', name: 'Laptop' }],
        1,
      ]);
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return asset by id', async () => {
      (prisma.asset.findFirst as jest.Mock).mockResolvedValue({
        id: 'asset-1',
        code: 'AST-001',
        name: 'Laptop',
      });
      const result = await service.findOne('asset-1');
      expect(result.success).toBe(true);
      expect(result.data.code).toBe('AST-001');
    });

    it('should throw NotFoundException if asset not found', async () => {
      (prisma.asset.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update asset', async () => {
      (prisma.asset.findFirst as jest.Mock).mockResolvedValue({
        id: 'asset-1',
        code: 'AST-001',
        name: 'Laptop',
      });
      (prisma.asset.update as jest.Mock).mockResolvedValue({
        id: 'asset-1',
        code: 'AST-001',
        name: 'Laptop',
        condition: 'RUSAK_RINGAN',
      });
      const result = await service.update('asset-1', {
        condition: 'RUSAK_RINGAN',
      });
      expect(result.success).toBe(true);
      expect(result.data.condition).toBe('RUSAK_RINGAN');
    });
  });

  describe('remove', () => {
    it('should soft delete asset', async () => {
      (prisma.asset.findFirst as jest.Mock).mockResolvedValue({
        id: 'asset-1',
        code: 'AST-001',
        name: 'Laptop',
      });
      (prisma.asset.update as jest.Mock).mockResolvedValue({});
      const result = await service.remove('asset-1');
      expect(result.success).toBe(true);
      expect(prisma.asset.update).toHaveBeenCalledWith({
        where: { id: 'asset-1' },
        data: { deletedAt: expect.any(Date) },
      });
    });
  });
});
