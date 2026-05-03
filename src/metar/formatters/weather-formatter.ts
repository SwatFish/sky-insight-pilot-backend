export class WeatherFormatter {
  static format(wxString?: string): string {
    if (!wxString) return 'No significant weather';

    return wxString
      .split(' ')
      .filter(Boolean)
      .map((code) => this.translateWxCode(code))
      .join(', ');
  }

  private static translateWxCode(code: string): string {
    const intensityMap: Record<string, string> = {
      '-': 'Light',
      '+': 'Heavy',
    };

    const phenomenonMap: Record<string, string> = {
      RA: 'rain',
      DZ: 'drizzle',
      SN: 'snow',
      FG: 'Fog',
      BR: 'Mist',
    };

    let intensity = '';
    let remaining = code;

    if (remaining.startsWith('-') || remaining.startsWith('+')) {
      intensity = intensityMap[remaining[0]];
      remaining = remaining.slice(1);
    }

    const hasShowers = remaining.includes('SH');
    const hasThunderstorm = remaining.includes('TS');

    remaining = remaining.replace('SH', '').replace('TS', '');

    const phenomenonMatch = remaining.match(/RA|DZ|SN|FG|BR/);
    const phenomenon = phenomenonMatch
      ? phenomenonMap[phenomenonMatch[0]]
      : remaining;

    if (hasThunderstorm && phenomenon) {
      return `Thunderstorm with ${phenomenon}`;
    }

    if (hasShowers && phenomenon) {
      return `${intensity ? `${intensity} ` : ''}${phenomenon} showers`;
    }

    if (intensity && phenomenon) {
      return `${intensity} ${phenomenon}`;
    }

    return phenomenon || code;
  }
}
