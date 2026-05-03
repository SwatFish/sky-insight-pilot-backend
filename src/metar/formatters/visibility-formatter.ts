import { NoaaMetarReport } from '../../integrations/noaa/dto/noaa-metar-response.dto';

export class VisibilityFormatter {
  static format(report: NoaaMetarReport): string | null {
    const rawVisibility = this.extractVisibilityFromRawMetar(report.rawOb);

    if (rawVisibility) return rawVisibility;

    if (!report.visib) return null;

    if (report.visib === '6+') {
      return '10 km or more';
    }

    const statuteMiles = this.parseStatuteMiles(report.visib);

    if (statuteMiles !== null) {
      return this.statuteMilesToMetric(statuteMiles);
    }

    return report.visib;
  }

  private static extractVisibilityFromRawMetar(rawOb?: string): string | null {
    if (!rawOb) return null;

    const parts = rawOb.split(' ');

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];

      if (part === 'CAVOK' || part === '9999') {
        return '10 km or more';
      }

      if (/^\d{4}$/.test(part)) {
        return `${Number(part)} m`;
      }

      if (/^\d+(\/\d+)?SM$/.test(part)) {
        const value = part.replace('SM', '');
        const miles = this.parseStatuteMiles(value);

        return miles !== null ? this.statuteMilesToMetric(miles) : null;
      }

      if (
        /^\d+$/.test(part) &&
        parts[i + 1] &&
        /^\d+\/\d+SM$/.test(parts[i + 1])
      ) {
        const value = `${part} ${parts[i + 1].replace('SM', '')}`;
        const miles = this.parseStatuteMiles(value);

        return miles !== null ? this.statuteMilesToMetric(miles) : null;
      }
    }

    return null;
  }

  private static parseStatuteMiles(value: string): number | null {
    const normalized = value.replace('SM', '').trim();

    if (/^\d+(\.\d+)?$/.test(normalized)) {
      return Number(normalized);
    }

    if (/^\d+\/\d+$/.test(normalized)) {
      const [num, den] = normalized.split('/').map(Number);
      if (!den) return null;

      return num / den;
    }

    if (/^\d+\s+\d+\/\d+$/.test(normalized)) {
      const [whole, fraction] = normalized.split(/\s+/);
      const [num, den] = fraction.split('/').map(Number);

      if (!den) return null;

      return Number(whole) + num / den;
    }

    return null;
  }

  private static statuteMilesToMetric(statuteMiles: number): string {
    const meters = statuteMiles * 1609.344;

    if (meters >= 10000) {
      return '10 km or more';
    }

    // Show meters below 1 statute mile
    if (meters < 1600) {
      const roundedMeters = Math.round(meters / 50) * 50;
      return `${roundedMeters} m`;
    }

    const km = meters / 1000;
    const roundedKm = Math.round(km * 2) / 2;

    return `${roundedKm.toFixed(1)} km`;
  }
}