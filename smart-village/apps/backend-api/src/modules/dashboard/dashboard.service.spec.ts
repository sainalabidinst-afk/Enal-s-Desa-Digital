import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient() as any;

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(async () => {
    jest.clearAllMocks();
    (prisma.$transaction as jest.Mock).mockReset();
    (prisma.citizen.count as jest.Mock).mockReset();
    (prisma.citizen.groupBy as jest.Mock).mockReset();
    (prisma.letter.count as jest.Mock).mockReset();
    (prisma.letter.groupBy as jest.Mock).mockReset();
    (prisma.complaint.count as jest.Mock).mockReset();
    (prisma.complaint.groupBy as jest.Mock).mockReset();
    (prisma.asset.count as jest.Mock).mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [DashboardService],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOverview', () => {
    it('should return dashboard overview statistics', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([100, 50, 30, 10, 5, 20]);
      const result = await service.getOverview();
      expect(result.success).toBe(true);
      expect(result.data.totalCitizens).toBe(100);
      expect(result.data.totalLetters).toBe(50);
      expect(result.data.totalComplaints).toBe(30);
      expect(result.data.pendingLetters).toBe(10);
      expect(result.data.pendingComplaints).toBe(5);
      expect(result.data.totalAssets).toBe(20);
    });
  });

  describe('getStats', () => {
    it('should return grouped statistics', async () => {
      (prisma.citizen.groupBy as jest.Mock).mockResolvedValue([
        { gender: 'LAKI_LAKI', _count: { id: 50 } },
        { gender: 'PEREMPUAN', _count: { id: 50 } },
      ]);
      (prisma.letter.groupBy as jest.Mock).mockResolvedValue([
        { status: 'PENDING', _count: { id: 10 } },
        { status: 'APPROVED', _count: { id: 40 } },
      ]);
      (prisma.complaint.groupBy as jest.Mock).mockResolvedValue([
        { status: 'PENDING', _count: { id: 5 } },
        { status: 'RESOLVED', _count: { id: 25 } },
      ]);

      const result = await service.getStats();
      expect(result.success).toBe(true);
      expect(result.data.citizens).toHaveLength(2);
      expect(result.data.letters).toHaveLength(2);
      expect(result.data.complaints).toHaveLength(2);
    });
  });
});
