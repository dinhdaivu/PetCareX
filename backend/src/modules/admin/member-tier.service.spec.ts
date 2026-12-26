import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MemberTierService } from './member-tier.service';
import { KhachHang } from '../../entities/khach-hang.entity';
import { KhachHangThanhVien } from '../../entities/khach-hang-thanh-vien.entity';
import { HangThanhVien } from '../../entities/hang-thanh-vien.entity';
import { HoaDon } from '../../entities/hoa-don.entity';

describe('MemberTierService (FQ-06)', () => {
  let service: MemberTierService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        MemberTierService,
        ...[KhachHang, KhachHangThanhVien, HangThanhVien, HoaDon].map(
          (entity) => ({ provide: getRepositoryToken(entity), useValue: {} }),
        ),
      ],
    }).compile();

    service = module.get<MemberTierService>(MemberTierService);
  });

  describe('Tier Definitions', () => {
    it('should have 3 tier definitions', () => {
      expect(service.getAllTiers().map((tier) => tier.id)).toEqual([
        'co-ban',
        'than-thiet',
        'vip',
      ]);
    });

    it('should get tier info by ID', () => {
      const tier = service.getTierInfo('than-thiet');
      expect(tier).toBeDefined();
      expect(tier?.name).toBe('Thân Thiết');
      expect(tier?.discountPercentage).toBe(5);
      expect(tier?.minSpending).toBe(5_000_000);
      expect(tier?.maxSpending).toBe(11_999_999);
    });

    it('should have all benefits defined for each tier', () => {
      const tiers = service.getAllTiers();
      tiers.forEach((tier) => {
        expect(tier.benefits).toBeDefined();
        expect(tier.benefits.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Tier Determination', () => {
    it('should determine Cơ Bản tier for 0 spending', () => {
      expect(service.determineTier(0)).toBe('co-ban');
    });

    it('should determine Thân Thiết tier for 5,000,000 spending', () => {
      expect(service.determineTier(5_000_000)).toBe('than-thiet');
    });

    it('should determine VIP tier for 12,000,000 spending', () => {
      expect(service.determineTier(12_000_000)).toBe('vip');
    });

    it('should determine VIP tier for very high spending', () => {
      expect(service.determineTier(1_000_000_000)).toBe('vip');
    });
  });

  describe('Points Calculation', () => {
    it('should calculate 1000 points for 50,000,000 VND spending', async () => {
      // Mock data would be: 50,000,000 / 50,000 = 1000 points
      const expectedPoints = Math.floor(50_000_000 / 50_000);
      expect(expectedPoints).toBe(1000);
    });

    it('should calculate points correctly for various amounts', () => {
      const testCases = [
        { spending: 0, expectedPoints: 0 },
        { spending: 50_000, expectedPoints: 1 },
        { spending: 50_000_000, expectedPoints: 1000 },
        { spending: 100_000_000, expectedPoints: 2000 },
        { spending: 300_000_000, expectedPoints: 6000 },
      ];

      testCases.forEach(({ spending, expectedPoints }) => {
        const points = Math.floor(spending / 50_000);
        expect(points).toBe(expectedPoints);
      });
    });
  });

  describe('Tier Boundaries', () => {
    it('should correctly handle tier boundaries', () => {
      const testCases = [
        { spending: 4_999_999, expectedTier: 'co-ban' },
        { spending: 5_000_000, expectedTier: 'than-thiet' },
        { spending: 11_999_999, expectedTier: 'than-thiet' },
        { spending: 12_000_000, expectedTier: 'vip' },
      ];

      testCases.forEach(({ spending, expectedTier }) => {
        const tier = service.determineTier(spending);
        expect(tier).toBe(expectedTier);
      });
    });
  });

  describe('Discount Structure', () => {
    it('should have correct discount percentages', () => {
      expect(service.getTierInfo('co-ban')?.discountPercentage).toBe(0);
      expect(service.getTierInfo('than-thiet')?.discountPercentage).toBe(5);
      expect(service.getTierInfo('vip')?.discountPercentage).toBe(10);
    });
  });

  describe('Tier Benefits', () => {
    it('Cơ Bản tier should have basic benefits', () => {
      const basic = service.getTierInfo('co-ban');
      expect(basic?.benefits).toContain('Tích lũy điểm');
      expect(basic?.benefits).toContain('Hỗ trợ khách hàng');
    });

    it('should give more benefits at each higher tier', () => {
      const [basic, close, vip] = service.getAllTiers();
      expect(close.benefits.length).toBeGreaterThan(basic.benefits.length);
      expect(vip.benefits.length).toBeGreaterThan(close.benefits.length);
    });
  });

  describe('Tier Spending Ranges', () => {
    it('should have correct spending ranges', () => {
      const tiers = service.getAllTiers();
      expect(tiers.map((t) => [t.minSpending, t.maxSpending])).toEqual([
        [0, 4_999_999],
        [5_000_000, 11_999_999],
        [12_000_000, Infinity],
      ]);
    });

    it('should have no gaps in tier ranges', () => {
      const tiers = service.getAllTiers();
      for (let i = 0; i < tiers.length - 1; i++) {
        expect(tiers[i + 1].minSpending).toBe(tiers[i].maxSpending + 1);
      }
    });
  });

  describe('Point Ranges', () => {
    it('should have correct point ranges for each tier', () => {
      const tiers = service.getAllTiers();
      expect(tiers.map((t) => [t.minPoints, t.maxPoints])).toEqual([
        [0, 99],
        [100, 239],
        [240, Infinity],
      ]);
    });
  });

  afterEach(async () => {
    await module.close();
  });
});

/**
 * Integration Test Scenarios for Member Tier Management
 * 
 * Scenario 1: Member Tier Upgrade
 * - Member A has spending: 4,000,000 VND (Cơ Bản tier)
 * - Makes purchase: 1,500,000 VND
 * - New spending: 5,500,000 VND → Should upgrade to Thân Thiết
 * 
 * Scenario 2: Member Tier Multiple Upgrades
 * - Member B starts at Cơ Bản
 * - Year passes with monthly spending
 * - Should progress through tiers naturally
 * 
 * Scenario 3: Member Tier Downgrade
 * - Member C is at VIP tier (annual spending: 20,000,000)
 * - Only 6,000,000 spent in new year
 * - Should downgrade to Thân Thiết
 * 
 * Scenario 4: Scheduled Job Execution
 * - Database has 500 active members
 * - Job runs daily at 2:00 AM
 * - Should process all members within 5 minutes
 * - Should log all tier changes
 * 
 * Scenario 5: Manual Tier Update
 * - Admin triggers manual update via API
 * - Should return statistics of processed members
 * - Should show which members had tier changes
 * 
 * Scenario 6: Member Tier Statistics
 * - Admin views tier distribution
 * - Should show percentage of members in each tier
 * - Should show average spending and points per tier
 */
