import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ComplaintService, ComplaintCategory, ComplaintStatus } from './complaint.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

describe('ComplaintService', () => {
  let service: ComplaintService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.citizen.findFirst as jest.Mock).mockReset();
    (prisma.complaint.findFirst as jest.Mock).mockReset();
    (prisma.complaint.findMany as jest.Mock).mockReset();
    (prisma.complaint.count as jest.Mock).mockReset();
    (prisma.complaint.create as jest.Mock).mockReset();
    (prisma.complaint.update as jest.Mock).mockReset();
    (prisma.$transaction as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [ComplaintService],
    }).compile();

    service = module.get<ComplaintService>(ComplaintService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create complaint successfully', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue({
        id: 'citizen-1',
        nik: '3201010101010001',
        name: 'Budi Santoso',
        villageId: 'village-1',
      });
      (prisma.complaint.create as jest.Mock).mockResolvedValue({
        id: 'complaint-1',
        trackingNumber: 'COMP-20260101-0001',
        status: 'PENDING',
      });
      const result = await service.create(
        {
          citizenId: 'citizen-1',
          category: ComplaintCategory.INFRASTRUCTURE,
          subject: 'Jalan Rusak',
          description: 'Jalan rusak',
        },
        'user-1',
      );
      expect(result.success).toBe(true);
      expect(result.message).toBe('Complaint created successfully');
    });

    it('should throw BadRequestException if citizen not found', async () => {
      (prisma.citizen.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(
        service.create(
          {
            citizenId: 'nonexistent',
            category: ComplaintCategory.INFRASTRUCTURE,
            subject: 'Test',
            description: 'Test',
          },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return paginated complaints', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([
        [{ id: 'complaint-1', trackingNumber: 'COMP-20260101-0001', status: 'PENDING' }],
        1,
      ]);
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return complaint by id', async () => {
      (prisma.complaint.findFirst as jest.Mock).mockResolvedValue({
        id: 'complaint-1',
        trackingNumber: 'COMP-20260101-0001',
        status: 'PENDING',
      });
      const result = await service.findOne('complaint-1');
      expect(result.success).toBe(true);
      expect(result.data.trackingNumber).toBe('COMP-20260101-0001');
    });

    it('should throw NotFoundException if complaint not found', async () => {
      (prisma.complaint.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateStatus', () => {
    it('should update complaint status to resolved', async () => {
      (prisma.complaint.findFirst as jest.Mock).mockResolvedValue({
        id: 'complaint-1',
        trackingNumber: 'COMP-20260101-0001',
        status: 'PENDING',
      });
      (prisma.complaint.update as jest.Mock).mockResolvedValue({
        id: 'complaint-1',
        trackingNumber: 'COMP-20260101-0001',
        status: 'RESOLVED',
      });
      const result = await service.updateStatus(
        'complaint-1',
ComplaintStatus.RESOLVED,
        'user-1',
      );
      expect(result.success).toBe(true);
      expect(result.data.status).toBe('RESOLVED');
    });
  });

  describe('remove', () => {
    it('should soft delete complaint', async () => {
      (prisma.complaint.findFirst as jest.Mock).mockResolvedValue({
        id: 'complaint-1',
        trackingNumber: 'COMP-20260101-0001',
        status: 'PENDING',
      });
      (prisma.complaint.update as jest.Mock).mockResolvedValue({});
      const result = await service.remove('complaint-1');
      expect(result.success).toBe(true);
    });
  });
});
