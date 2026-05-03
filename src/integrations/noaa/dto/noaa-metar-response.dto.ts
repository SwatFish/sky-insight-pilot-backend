export type NoaaMetarResponse = NoaaMetarReport[];

export interface NoaaMetarReport {
  icaoId: string;
  receiptTime: string;
  obsTime: number;
  reportTime: string;

  temp: number;
  dewp: number;

  wdir: number;
  wspd: number;
  wgst: number;

  visib: string;

  altim: number;
  slp: number;

  qcField: number;
  presTend?: number;

  metarType: string;
  rawOb: string;

  lat: number;
  lon: number;
  elev: number;
  name: string;

  cover?: CloudCoverCode;
  clouds?: NoaaCloudLayer[];

  fltCat?: FlightCategory;
  wxString?: string;
}

interface NoaaCloudLayer {
  cover: CloudCoverCode;
  base?: number;
}

type CloudCoverCode = 'CLR' | 'SKC' | 'FEW' | 'SCT' | 'BKN' | 'OVC' | 'VV';

type FlightCategory = 'VFR' | 'MVFR' | 'IFR' | 'LIFR';
