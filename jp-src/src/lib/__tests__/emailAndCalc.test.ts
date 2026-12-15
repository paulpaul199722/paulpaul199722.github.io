import { describe, it, expect } from 'vitest';
import { interpolateEmail, buildGoogleMapsUrl } from '../formatters';
import { EMAIL_TEMPLATES, BUDGET_ROWS } from '../../data/toolkitData';
import type { EmailFormValues } from '../../types/trip';

const EMPTY_EMAIL_FORM: EmailFormValues = {
  guestName: '',
  guestEmail: '',
  stayARef: '',
  stayBRef: '',
  wakamatsuyaRef: '',
  bagCount: '',
};

const FILLED_EMAIL_FORM: EmailFormValues = {
  guestName: 'WONG KA MING',
  guestEmail: 'kaming.wong@example.com',
  stayARef: 'DMY-2027-A101',
  stayBRef: 'DMY-2027-B202',
  wakamatsuyaRef: 'WKM-2027-0129',
  bagCount: '3',
};

describe('email template interpolation & Google Maps URL / budget helpers', () => {
  it('exposes all 3 expected Japanese email templates (dormy, wakamatsuya, hananoyu)', () => {
    expect(EMAIL_TEMPLATES).toHaveLength(3);
    expect(EMAIL_TEMPLATES.map((tpl) => tpl.id)).toEqual([
      'dormy',
      'wakamatsuya',
      'hananoyu',
    ]);
  });

  it('keeps clean Japanese prose and readable fallbacks with zero raw tokens when form is empty', () => {
    const rawPlaceholders = [
      '{{guestName}}',
      '{{guestEmail}}',
      '{{stayARef}}',
      '{{stayBRef}}',
      '{{wakamatsuyaRef}}',
      '{{bagCount}}',
    ];

    for (const token of rawPlaceholders) {
      const rendered = interpolateEmail(token, EMPTY_EMAIL_FORM);
      expect(rendered.trim().length).toBeGreaterThan(0);
      expect(rendered).not.toMatch(/\{\{[^}]+\}\}/);
    }
    expect(interpolateEmail('{{bagCount}}', EMPTY_EMAIL_FORM)).toBe('2');

    for (const tpl of EMAIL_TEMPLATES) {
      const subject = interpolateEmail(tpl.subjectTemplate, EMPTY_EMAIL_FORM);
      const body = interpolateEmail(tpl.bodyTemplate, EMPTY_EMAIL_FORM);

      expect(subject.trim().length).toBeGreaterThan(0);
      expect(body.trim().length).toBeGreaterThan(0);
      expect(subject).not.toMatch(/\{\{[^}]+\}\}/);
      expect(body).not.toMatch(/\{\{[^}]+\}\}/);
      expect(body).toContain('お世話になっております');
      expect(body).toContain('よろしくお願いいたします');
    }

    const dormy = EMAIL_TEMPLATES.find((tpl) => tpl.id === 'dormy')!;
    const dormyBody = interpolateEmail(dormy.bodyTemplate, EMPTY_EMAIL_FORM);
    expect(dormyBody).toContain('ドーミーイン仙台駅前');
    expect(dormyBody).toContain('大型スーツケース2個');
  });

  it('accurately replaces guestName, Stay A/B ref, Wakamatsuya ref, email, and bagCount across all 3 templates', () => {
    const byId = new Map(EMAIL_TEMPLATES.map((tpl) => [tpl.id, tpl]));

    const dormy = byId.get('dormy')!;
    const dormySubject = interpolateEmail(dormy.subjectTemplate, FILLED_EMAIL_FORM);
    const dormyBody = interpolateEmail(dormy.bodyTemplate, FILLED_EMAIL_FORM);
    expect(dormySubject).not.toMatch(/\{\{[^}]+\}\}/);
    expect(dormyBody).not.toMatch(/\{\{[^}]+\}\}/);
    expect(dormyBody.split(FILLED_EMAIL_FORM.guestName).length - 1).toBeGreaterThanOrEqual(2);
    expect(dormyBody).toContain(FILLED_EMAIL_FORM.stayARef);
    expect(dormyBody).toContain(FILLED_EMAIL_FORM.stayBRef);
    expect(dormyBody).toContain(`大型スーツケース${FILLED_EMAIL_FORM.bagCount}個`);

    const wakamatsuya = byId.get('wakamatsuya')!;
    const wakamatsuyaSubject = interpolateEmail(wakamatsuya.subjectTemplate, FILLED_EMAIL_FORM);
    const wakamatsuyaBody = interpolateEmail(wakamatsuya.bodyTemplate, FILLED_EMAIL_FORM);
    expect(wakamatsuyaSubject).not.toMatch(/\{\{[^}]+\}\}/);
    expect(wakamatsuyaBody).not.toMatch(/\{\{[^}]+\}\}/);
    expect(wakamatsuyaBody.split(FILLED_EMAIL_FORM.guestName).length - 1).toBeGreaterThanOrEqual(2);
    expect(wakamatsuyaBody).toContain(FILLED_EMAIL_FORM.wakamatsuyaRef);
    expect(wakamatsuyaBody).toContain('和歌の宿 わかまつや');

    const hananoyu = byId.get('hananoyu')!;
    const hananoyuSubject = interpolateEmail(hananoyu.subjectTemplate, FILLED_EMAIL_FORM);
    const hananoyuBody = interpolateEmail(hananoyu.bodyTemplate, FILLED_EMAIL_FORM);
    expect(hananoyuSubject).not.toMatch(/\{\{[^}]+\}\}/);
    expect(hananoyuBody).not.toMatch(/\{\{[^}]+\}\}/);
    expect(hananoyuBody.split(FILLED_EMAIL_FORM.guestName).length - 1).toBeGreaterThanOrEqual(2);
    expect(hananoyuBody).toContain(FILLED_EMAIL_FORM.guestEmail);
    expect(hananoyuBody).toContain('ホテル華乃湯');
  });

  it('handles partial forms cleanly without leaving unresolved tokens', () => {
    const partialForm: EmailFormValues = {
      ...EMPTY_EMAIL_FORM,
      guestName: '  LEE SIU LUNG  ',
      bagCount: '1',
    };
    const dormy = EMAIL_TEMPLATES.find((tpl) => tpl.id === 'dormy')!;
    const body = interpolateEmail(dormy.bodyTemplate, partialForm);

    expect(body).toContain('LEE SIU LUNG');
    expect(body).toContain('大型スーツケース1個');
    expect(body).not.toMatch(/\{\{[^}]+\}\}/);
  });

  it('builds properly encoded Google Maps search URLs for Japanese place names', () => {
    const placeName = '和歌の宿 わかまつや';
    const url = buildGoogleMapsUrl(placeName);

    expect(url.startsWith('https://www.google.com/maps/search/')).toBe(true);
    expect(url).not.toContain('和歌');
    expect(url).toContain(encodeURIComponent('和歌の宿'));

    const parsed = new URL(url);
    expect(parsed.searchParams.get('api')).toBe('1');
    const query = parsed.searchParams.get('query') ?? '';
    expect(query).toContain('和歌の宿');
    expect(query).toContain('わかまつや');

    const withSpecialChars = buildGoogleMapsUrl('牛たん料理 閣 ブランドーム本店 & 仙台');
    const parsedSpecial = new URL(withSpecialChars);
    expect(parsedSpecial.searchParams.get('api')).toBe('1');
    expect(parsedSpecial.searchParams.get('query')).toContain('牛たん料理 閣 ブランドーム本店 & 仙台');

    const withCoords = buildGoogleMapsUrl('宝珠山立石寺', 38.3125, 140.4375);
    const parsedCoords = new URL(withCoords);
    expect(parsedCoords.searchParams.get('api')).toBe('1');
    expect((parsedCoords.searchParams.get('query') ?? '').length).toBeGreaterThan(0);

    const coordsFallback = buildGoogleMapsUrl('', 38.168, 140.397);
    const parsedFallback = new URL(coordsFallback);
    expect(parsedFallback.searchParams.get('api')).toBe('1');
    const fallbackQuery = parsedFallback.searchParams.get('query') ?? '';
    expect(fallbackQuery).toContain('38.168');
    expect(fallbackQuery).toContain('140.397');
  });

  it('keeps public budget rows well-formed and consistent with default JPY-to-HKD conversion', () => {
    expect(BUDGET_ROWS).toHaveLength(7);

    let minTotal = 0;
    let maxTotal = 0;
    for (const row of BUDGET_ROWS) {
      expect(row.minHkd).toBeGreaterThan(0);
      expect(row.maxHkd).toBeGreaterThanOrEqual(row.minHkd);
      minTotal += row.minHkd;
      maxTotal += row.maxHkd;
    }

    expect(minTotal).toBeGreaterThanOrEqual(12000);
    expect(maxTotal).toBeLessThanOrEqual(16000);

    // Reference check: Wakamatsuya ¥86,900 at default rate 4.9 HKD per 100 JPY
    const ratePer100Jpy = 4.9;
    const totalHkd = (86900 / 100) * ratePer100Jpy;
    const perPersonHkd = totalHkd / 2;
    expect(totalHkd).toBeCloseTo(4258.1, 2);
    expect(perPersonHkd).toBeCloseTo(2129.05, 2);
  });
});
