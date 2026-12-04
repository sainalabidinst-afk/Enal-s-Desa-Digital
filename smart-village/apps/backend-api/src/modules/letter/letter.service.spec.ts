import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { LetterService } from './letter.service';
import { LetterStatus } from './letter.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

describe('LetterService', () => {
  let service: LetterService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.letterType.findFirst as jest.Mock).mockReset();
    (prisma.citizen.findFirst as jest.Mock).mockReset();
    (prisma.letter.findFirst as jest.Mock).mockReset();
    (prisma.letter.findMany as jest.Mock).mockReset();
    (prisma.letter.count as jest.Mock).mockReset();
    (prisma.letter.create as jest.Mock).mockReset();
    (prisma.letter.update as jest.Mock).mockReset();
    (prisma.letterType.findMany as jest.Mock).mockReset();
    (prisma.$transaction as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [LetterService],
    }).compile();

    service = module.get<LetterService>(LetterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create letter successfully', async () => {
      (prisma.letterType.findFirst as jest.Mock).mockResolvedValue({
        id: 'lettertype-1',
        code: 'DOMISILI',
        name: 'Surat Keterangan Domisili',
        requiresApproval: true,
      });
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
        villageId: 'village-1',
      });
      (prisma.letter.create as jest.Mock).mockResolvedValue({
        id: 'letter-1',
        letterNumber: '0001/2026',
        status: 'PENDING',
      });
      const result = await service.create(
        {
          citizenId: 'citizen-1',
          letterTypeId: 'lettertype-1',
          subject: 'Surat Domisili',
        },
        'user-1',
      );
      expect(result.success).toBe(true);
      expect(result.message).toBe('Letter created successfully');
    });

    it('should throw BadRequestException if letter type invalid', async () => {
      (prisma.letterType.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(
        service.create(
          {
            citizenId: 'citizen-1',
            letterTypeId: 'invalid',
            subject: 'Test',
          },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if citizen not found', async () => {
      (prisma.letterType.findFirst as jest.Mock).mockResolvedValue({
        id: 'lettertype-1',
        code: 'DOMISILI',
        name: 'Surat Keterangan Domisili',
        requiresApproval: true,
      });
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(
        service.create(
          {
            citizenId: 'nonexistent',
            letterTypeId: 'lettertype-1',
            subject: 'Test',
          },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return paginated letters', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([
        [{ id: 'letter-1', letterNumber: '0001/2026', status: 'PENDING' }],
        1,
      ]);
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return letter by id', async () => {
      (prisma.letter.findFirst as jest.Mock).mockResolvedValue({
        id: 'letter-1',
        letterNumber: '0001/2026',
        status: 'PENDING',
      });
      const result = await service.findOne('letter-1');
      expect(result.success).toBe(true);
      expect(result.data.letterNumber).toBe('0001/2026');
    });

    it('should throw NotFoundException if letter not found', async () => {
      (prisma.letter.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateStatus', () => {
    it('should update letter status', async () => {
      (prisma.letter.findFirst as jest.Mock).mockResolvedValue({
        id: 'letter-1',
        letterNumber: '0001/2026',
        status: 'PENDING',
      });
      (prisma.letter.update as jest.Mock).mockResolvedValue({
        id: 'letter-1',
        letterNumber: '0001/2026',
        status: 'APPROVED',
      });
      const result = await service.updateStatus(
        'letter-1',
LetterStatus.APPROVED,
        'user-1',
      );
      expect(result.success).toBe(true);
      expect(result.data.status).toBe('APPROVED');
    });
  });

  describe('getLetterTypes', () => {
    it('should return letter types', async () => {
      (prisma.letterType.findMany as jest.Mock).mockResolvedValue([
        {
          id: 'lettertype-1',
          code: 'DOMISILI',
          name: 'Surat Keterangan Domisili',
          requiresApproval: true,
        },
      ]);
      const result = await service.getLetterTypes();
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
    });
  });
});
