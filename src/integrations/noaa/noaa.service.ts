import { Injectable } from '@nestjs/common';
import {NoaaMetarReport, NoaaMetarResponse} from "./dto/noaa-metar-response.dto";

const BASE_URL = 'https://aviationweather.gov/api/data';

@Injectable()
export class NoaaService {
    constructor() { }

    async getLatestMetar(icao: string): Promise<NoaaMetarReport | null> {
        const reports = await this.get<NoaaMetarResponse>('/metar', {
            ids: icao.toUpperCase(),
            format: 'json',
        });

        return reports.at(0) ?? null;
    }

    private async get<T>(path: string, params: Record<string, string | number>): Promise<T> {
        const url = new URL(`${BASE_URL}${path}`);

        Object.entries(params).forEach(([key, value]) => {
            url.searchParams.set(key, String(value));
        });

        const response = await fetch(url.toString(), {
            headers: {
                Accept: 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`NOAA request failed: ${response.status}`);
        }

        return await response.json() as Promise<T>;    }
}
