export type MetarIcaoInfo = {
  issuedTime: string;
  icao: string;
  raw: string;
  windSpeed: number;
  windDirection: number;
  windGust: number;
  visibility: string;
  temperature: number;
  dewPoint: number;
  altimeter: number;
  cloudLayer: NoaaCloudLayer[] | undefined;
  wxString?: string;
  fltCat: FlightCategory;
};

interface NoaaCloudLayer {
  cover: CloudCoverCode;
  base?: number;
}

type CloudCoverCode = 'CLR' | 'SKC' | 'FEW' | 'SCT' | 'BKN' | 'OVC' | 'VV';
type FlightCategory = 'VFR' | 'MVFR' | 'IFR' | 'LIFR';
