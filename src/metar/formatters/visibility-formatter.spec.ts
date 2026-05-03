import { VisibilityFormatter } from './visibility-formatter';
import { NoaaMetarReport } from '../../integrations/noaa/dto/noaa-metar-response.dto';

describe('VisibilityFormatter', () => {
  it('should handle 9999', () => {
    const report = {
      rawOb: 'METAR EBBR 030920Z 24007KT 9999',
    } as NoaaMetarReport;

    expect(VisibilityFormatter.format(report)).toBe('10 km or more');
  });

  it('should convert SM to km', () => {
    const report = {
      rawOb: 'METAR KJFK 031151Z 18008KT 6SM',
    } as NoaaMetarReport;

    expect(VisibilityFormatter.format(report)).toBe('9.5 km');
  });

  it('should handle fractions', () => {
    const report = {
      rawOb: 'METAR KJFK 031151Z 18008KT 1 1/2SM',
    } as NoaaMetarReport;

    expect(VisibilityFormatter.format(report)).toBe('2.5 km');
  });

  it('should round meters nicely', () => {
    const report = {
      rawOb: 'METAR KJFK 031151Z 18008KT 3/4SM',
    } as NoaaMetarReport;

    expect(VisibilityFormatter.format(report)).toBe('1200 m');
  });
});
