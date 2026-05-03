import { NoaaMetarReport } from '../integrations/noaa/dto/noaa-metar-response.dto';
import { MetarIcaoInfo } from './dto/metar-info.dto';
import { WeatherFormatter } from './formatters/weather-formatter';
import { VisibilityFormatter } from './formatters/visibility-formatter';
import { DateFormatter } from './formatters/date-formatter';

export class MetarFormatter {
  static format(metarReport: NoaaMetarReport): MetarIcaoInfo | null {
    if (!metarReport) return null;

    return {
      issuedTime: DateFormatter.formatIssued(metarReport.reportTime),
      icao: metarReport.icaoId,
      raw: metarReport.rawOb,

      windSpeed: metarReport.wspd ?? null,
      windDirection: metarReport.wdir ?? null,
      windGust: metarReport.wgst ?? null,

      visibility: VisibilityFormatter.format(metarReport) ?? '',

      temperature: metarReport.temp ?? null,
      dewPoint: metarReport.dewp ?? null,
      altimeter: metarReport.altim ?? null,

      cloudLayer: metarReport.clouds ?? [],

      wxString: WeatherFormatter.format(metarReport.wxString),

      fltCat: metarReport.fltCat ?? 'VFR',
    };
  }
}