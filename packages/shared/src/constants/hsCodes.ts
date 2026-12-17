export type CraftCategorySlug =
  | 'ceramics'
  | 'lacquerware'
  | 'silk'
  | 'rattan-bamboo'
  | 'specialty-coffee'
  | 'heritage-tea';

export interface HsCategoryConfig {
  slug: CraftCategorySlug;
  hsCode: string;
  nameEn: string;
  nameVi: string;
  customsDescriptionEn: string;
  descriptionEn: string;
  descriptionVi: string;
  baseDutyPct: number;
  artisanHubVi: string;
  artisanHubEn: string;
  logisticsProfile: 'HEAVY_COMPACT' | 'FRAGILE_MEDIUM' | 'LIGHT_COMPACT' | 'BULKY_DIM';
}

export const HS_CODE_CATEGORIES: readonly HsCategoryConfig[] = [
  {
    slug: 'ceramics',
    hsCode: '6912.00',
    nameEn: 'Artisan Ceramics & Stoneware',
    nameVi: 'Gốm sứ Thủ công Mỹ nghệ',
    customsDescriptionEn: 'Ceramic tableware and ornamental stoneware of Vietnamese origin',
    descriptionEn: 'Wood-fired celadon teaware and hand-glazed stoneware from Bát Tràng & Chu Đậu kilns.',
    descriptionVi: 'Ấm chén men ngọc và đồ gốm thủ công từ làng nghề Bát Tràng & Chu Đậu.',
    baseDutyPct: 8.5,
    artisanHubVi: 'Bát Tràng, Hà Nội',
    artisanHubEn: 'Bat Trang, Hanoi',
    logisticsProfile: 'HEAVY_COMPACT',
  },
  {
    slug: 'lacquerware',
    hsCode: '4420.11',
    nameEn: 'Hand-Painted Lacquerware',
    nameVi: 'Sơn mài Truyền thống',
    customsDescriptionEn: 'Lacquered wooden trays, bowls and decorative articles',
    descriptionEn: 'Multi-layer natural resin lacquer trays and eggshell inlay vessels cured over 90 days.',
    descriptionVi: 'Khay trà, bát gỗ và tranh sơn mài khảm trứng truyền thống ủ sơn ta.',
    baseDutyPct: 5.2,
    artisanHubVi: 'Hạ Thái, Hà Nội',
    artisanHubEn: 'Ha Thai, Hanoi',
    logisticsProfile: 'FRAGILE_MEDIUM',
  },
  {
    slug: 'silk',
    hsCode: '5007.20',
    nameEn: 'Mulberry Silk & Textiles',
    nameVi: 'Lụa Tơ tằm & Thổ cẩm',
    customsDescriptionEn: 'Woven fabrics containing 85% or more by weight of mulberry silk',
    descriptionEn: 'Lightweight hand-loomed mulberry silk scarves and botanical-dyed home textiles.',
    descriptionVi: 'Khăn lụa tơ tằm dệt thủ công và vải nhuộm thảo mộc tự nhiên.',
    baseDutyPct: 6.4,
    artisanHubVi: 'Vạn Phúc & Bảo Lộc',
    artisanHubEn: 'Van Phuc & Bao Loc',
    logisticsProfile: 'LIGHT_COMPACT',
  },
  {
    slug: 'rattan-bamboo',
    hsCode: '4602.11',
    nameEn: 'Rattan & Bamboo Craft',
    nameVi: 'Mây tre đan Xuất khẩu',
    customsDescriptionEn: 'Basketwork, lampshades and wickerwork of bamboo or rattan',
    descriptionEn: 'Sculptural pendant lampshades and woven storage baskets subject to volumetric weight.',
    descriptionVi: 'Đèn mây tre và giỏ đan thủ công siêu nhẹ nhưng kích thước cồng kềnh.',
    baseDutyPct: 7.0,
    artisanHubVi: 'Phú Vinh, Chương Mỹ',
    artisanHubEn: 'Phu Vinh, Hanoi',
    logisticsProfile: 'BULKY_DIM',
  },
  {
    slug: 'specialty-coffee',
    hsCode: '0901.21',
    nameEn: 'Highland Specialty Coffee',
    nameVi: 'Cà phê Đặc sản Tây Nguyên',
    customsDescriptionEn: 'Roasted coffee, not decaffeinated, micro-lot export pouches',
    descriptionEn: 'Single-origin Arabica & Fine Robusta micro-lots from Đà Lạt and Cầu Đất highlands.',
    descriptionVi: 'Cà phê Arabica Cầu Đất và Fine Robusta rang mộc chuẩn xuất khẩu.',
    baseDutyPct: 3.5,
    artisanHubVi: 'Cầu Đất, Lâm Đồng',
    artisanHubEn: 'Cau Dat, Lam Dong',
    logisticsProfile: 'LIGHT_COMPACT',
  },
  {
    slug: 'heritage-tea',
    hsCode: '0902.10',
    nameEn: 'Ancient Shan Tuyet Tea',
    nameVi: 'Trà Shan Tuyết Cổ thụ',
    customsDescriptionEn: 'Green and fermented specialty tea in retail-sealed export tins',
    descriptionEn: 'Wild-harvested high-altitude Shan Tuyet buds and lotus-scented heritage teas.',
    descriptionVi: 'Bạch trà, hồng trà Shan Tuyết cổ thụ vùng núi cao và trà ướp sen Tây Hồ.',
    baseDutyPct: 4.0,
    artisanHubVi: 'Suối Giàng & Tây Côn Lĩnh',
    artisanHubEn: 'Suoi Giang & Ha Giang',
    logisticsProfile: 'LIGHT_COMPACT',
  },
] as const;

export const HS_CATEGORY_MAP: Record<CraftCategorySlug, HsCategoryConfig> =
  HS_CODE_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.slug] = item;
      return acc;
    },
    {} as Record<CraftCategorySlug, HsCategoryConfig>
  );
