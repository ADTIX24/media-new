import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADIX_SERVICES,
  validateContactForm,
  calculateCardTilt,
  calculateProjectBlueprint,
  filterPortfolioProjects,
  PortfolioProject,
} from './agencyLogic';

test('ADIX_SERVICES includes all 4 core Arabic services requested', () => {
  assert.equal(ADIX_SERVICES.length, 4);
  assert.equal(ADIX_SERVICES[0].title, 'إدارة سوشيال ميديا');
  assert.equal(ADIX_SERVICES[1].title, 'متجر إلكتروني متكامل');
  assert.equal(ADIX_SERVICES[2].title, 'تصميم مواقع احترافية');
  assert.equal(ADIX_SERVICES[3].title, 'تحويل الموقع لتطبيق أندرويد');
});

test('validateContactForm rejects empty or invalid inputs and accepts valid Arabic inquiry', () => {
  const emptyResult = validateContactForm({
    name: '',
    phone: '',
    service: '',
    message: '',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.phone);
  assert.ok(emptyResult.errors.service);
  assert.ok(emptyResult.errors.message);

  const badPhoneResult = validateContactForm({
    name: 'خالد العتيبي',
    phone: 'abc12',
    service: 'متجر إلكتروني متكامل',
    message: 'نرغب في إطلاق متجر إلكتروني متخصص للعطور الفاخرة.',
  });
  assert.equal(badPhoneResult.valid, false);
  assert.ok(badPhoneResult.errors.phone);

  const validResult = validateContactForm({
    name: 'خالد العتيبي',
    phone: '+966501234567',
    service: 'متجر إلكتروني متكامل',
    message: 'نرغب في إطلاق متجر إلكتروني متخصص للعطور الفاخرة.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('calculateCardTilt returns symmetric 3D tilt angles and clamped glare percentages', () => {
  const centerTilt = calculateCardTilt(0.5, 0.5, 10);
  assert.equal(centerTilt.rotateX, 0);
  assert.equal(centerTilt.rotateY, 0);
  assert.equal(centerTilt.glareX, 50);
  assert.equal(centerTilt.glareY, 50);

  const cornerTilt = calculateCardTilt(1, 0, 12);
  assert.equal(cornerTilt.rotateX, 12);
  assert.equal(cornerTilt.rotateY, 12);
  assert.equal(cornerTilt.glareX, 100);
  assert.equal(cornerTilt.glareY, 0);
});

test('calculateProjectBlueprint scales investment and timeline accurately', () => {
  const startupEstimate = calculateProjectBlueprint('ecommerce', 'startup', false);
  const enterpriseEstimate = calculateProjectBlueprint('ecommerce', 'enterprise', false);

  assert.equal(startupEstimate.serviceTitle, 'متجر إلكتروني متكامل');
  assert.ok(enterpriseEstimate.estimatedInvestmentSAR > startupEstimate.estimatedInvestmentSAR);
  assert.ok(enterpriseEstimate.estimatedWeeks > startupEstimate.estimatedWeeks);
  assert.equal(enterpriseEstimate.roadmapSteps.length, 3);
});

test('filterPortfolioProjects filters by category and returns all for "all"', () => {
  const sample: PortfolioProject[] = [
    {
      id: 'p1',
      title: 'منصة الفاخر',
      client: 'الفاخر للساعات',
      category: 'ecommerce',
      categoryLabel: 'متجر إلكتروني متكامل',
      year: '2026',
      metricImpact: '+180% مبيعات',
      summary: 'متجر ساعات فاخرة',
      imagePath: '/test1.jpg',
      deliverables: ['دفع', 'شحن'],
    },
    {
      id: 'p2',
      title: 'تطبيق ثروة',
      client: 'ثروة المالية',
      category: 'android',
      categoryLabel: 'تطبيق أندرويد',
      year: '2026',
      metricImpact: '+210% تفاعل',
      summary: 'تطبيق أندرويد مالي',
      imagePath: '/test2.jpg',
      deliverables: ['APK', 'إشعارات'],
    },
  ];

  assert.equal(filterPortfolioProjects(sample, 'all').length, 2);
  assert.equal(filterPortfolioProjects(sample, 'android').length, 1);
  assert.equal(filterPortfolioProjects(sample, 'android')[0].id, 'p2');
});

test('isValidLogoDataUrl validates base64 image DataURLs for custom logo persistence', async () => {
  const { isValidLogoDataUrl } = await import('./agencyLogic');
  assert.equal(isValidLogoDataUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='), true);
  assert.equal(isValidLogoDataUrl(''), false);
  assert.equal(isValidLogoDataUrl(null), false);
  assert.equal(isValidLogoDataUrl('/src/assets/images/adix-logo-transparent.png'), false);
});

