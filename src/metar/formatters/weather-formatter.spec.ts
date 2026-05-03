import { WeatherFormatter } from './weather-formatter';

describe('WeatherFormatter', () => {
  it('should Translate single weather cope', () => {
    expect(WeatherFormatter.format('-RA')).toBe('Light rain');
  });

  it('should translate multiple weather codes', () => {
    expect(WeatherFormatter.format('-RA FG')).toBe('Light rain, Fog');
  });
  it('should handle showers correctly', () => {
    expect(WeatherFormatter.format('-SHRA')).toBe('Light rain showers');
  });
  it('should handle thunderstorm', () => {
    expect(WeatherFormatter.format('TSRA')).toBe('Thunderstorm with rain');
  });

  it('should return default when empty', () => {
    expect(WeatherFormatter.format(undefined)).toBe('No significant weather');
  });
});
