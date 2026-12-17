import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, of, map, delay, tap, switchMap } from 'rxjs';
import { Country, Translation } from '../interfaces/countries';
import { CacheStore } from '../interfaces/cahce-store.interface';
import { Region } from '../interfaces/region.type';
import { ApiCountry, ApiCountryListResponse, ApiTranslation } from '../interfaces/countries-api.interface';

@Injectable({ providedIn: 'root' })
export class CountryService {
  private apiUrl: string = 'https://api.restcountries.com/countries/v5';
  private apiKey: string = '123456789abcdef'; // Reemplaza con tu clave de API real

  private httpOptions = {
    headers: new HttpHeaders({ Authorization: `Bearer ${this.apiKey}` }),
  };

  public cacheStore: CacheStore = {
    byCapital: { term: '', countries: [] },
    byCountries: { term: '', countries: [] },
    byRegion: { region: '', countries: [] },
  };

  constructor(private http: HttpClient) {
    this.loadLocalStorage();
  }

  private saveLocalStorage() {
    localStorage.setItem('cacheStore', JSON.stringify(this.cacheStore));
  }

  private loadLocalStorage() {
    if (!localStorage.getItem('cacheStore')) return;

    this.cacheStore = JSON.parse(localStorage.getItem('cacheStore')!);
  }

  searchCountryByAlphaCode(code: string): Observable<Country | null> {
    return this.fetchCountries(
      `codes.alpha_3/${encodeURIComponent(code)}`,
    ).pipe(
      switchMap((countries) =>
        countries.length > 0
          ? of(countries[0])
          : this.fetchCountries(
              `codes.alpha_2/${encodeURIComponent(code)}`,
            ).pipe(map((fallback) => fallback[0] ?? null)),
      ),
      catchError(() => of(null)),
    );
  }

  private fetchCountries(path: string): Observable<Country[]> {
    return this.searchCountryRequest(`${this.apiUrl}/${path}`);
  }

  private searchCountryRequest(url: string): Observable<Country[]> {
    return this.http.get<ApiCountryListResponse>(url, this.httpOptions).pipe(
      // delay(2000),
      map((response) =>
        response.data.objects.map((country) => this.mapCountry(country)),
      ),
      catchError(() => of([])),
    );
  }

  searchCapital(capital: string): Observable<Country[]> {
    if (!capital.trim()) {
      return of([]);
    }
    const url = `${this.apiUrl}/capitals/${encodeURIComponent(capital)}`;
    return this.searchCountryRequest(url).pipe(
      tap(
        (countries) =>
          (this.cacheStore.byCapital = { term: capital, countries }),
      ),
      tap(() => this.saveLocalStorage()),
    );
  }

  searchCountry(pais: string): Observable<Country[]> {
    if (!pais.trim()) {
      return of([]);
    }
    const url = `${this.apiUrl}/name?q=${encodeURIComponent(pais)}&limit=100`;
    return this.searchCountryRequest(url).pipe(
      tap(
        (countries) =>
          (this.cacheStore.byCountries = { term: pais, countries }),
      ),
      tap(() => this.saveLocalStorage()),
    );
  }

  searchRegion(region: Region): Observable<Country[]> {
    if (!region.trim()) {
      return of([]);
    }
    const url = `${this.apiUrl}?region=${encodeURIComponent(region)}&limit=100`;
    return this.searchCountryRequest(url).pipe(
      tap((countries) => (this.cacheStore.byRegion = { region, countries })),
      tap(() => this.saveLocalStorage()),
    );
  }

  // La API v5 usa 'fas' donde la v3.1 usaba 'per' (persa); se conserva el alias
  private mapTranslations(translations?: { [key: string]: ApiTranslation }): {
    [key: string]: Translation;
  } {
    const result: { [key: string]: Translation } = { ...(translations ?? {}) };
    if (!result['per'] && result['fas']) {
      result['per'] = result['fas'];
    }
    return result;
  }

  // Convierte un objeto de la API v5 al modelo Country (forma v3.1) que usa la app
  private mapCountry(country: ApiCountry): Country {
    const capitalCoordinates = country.capitals?.[0]?.coordinates;

    return {
      name: {
        common: country.names.common,
        official: country.names.official,
        nativeName: country.names.native ?? {},
      },
      tld: country.tlds ?? [],
      cca2: country.codes.alpha_2 ?? '',
      ccn3: country.codes.ccn3 ?? '',
      cca3: country.codes.alpha_3 ?? '',
      cioc: country.codes.cioc ?? '',
      independent: country.classification?.sovereign ?? false,
      status: country.classification?.iso_status ?? '',
      unMember: country.classification?.un_member ?? false,
      currencies: Object.fromEntries(
        (country.currencies ?? []).map((currency) => [
          currency.code,
          { name: currency.name, symbol: currency.symbol ?? '' },
        ]),
      ),
      idd: {
        root: country.calling_codes?.[0] ? `+${country.calling_codes[0]}` : '',
        suffixes: [],
      },
      capital: (country.capitals ?? []).map((capital) => capital.name),
      altSpellings: country.names.alternates ?? [],
      region: country.region ?? '',
      subregion: country.subregion ?? '',
      languages: Object.fromEntries(
        (country.languages ?? []).map((language) => [
          language.iso639_1 ??
            language.iso639_2b ??
            language.iso639_3 ??
            language.bcp47 ??
            '',
          language.name,
        ]),
      ),
      translations: this.mapTranslations(country.names.translations),
      latlng: country.coordinates
        ? [country.coordinates.lat, country.coordinates.lng]
        : [],
      landlocked: country.landlocked ?? false,
      borders: country.borders ?? [],
      area: country.area?.kilometers ?? 0,
      demonyms: {
        eng: country.demonyms?.eng ?? { f: '', m: '' },
        fra: country.demonyms?.fra ?? { f: '', m: '' },
      },
      flag: country.flag?.emoji ?? '',
      maps: {
        googleMaps: country.links?.google_maps ?? '',
        openStreetMaps: country.links?.open_street_maps ?? '',
      },
      population: country.population ?? 0,
      gini: country.economy?.gini_coefficient,
      fifa: country.codes.fifa ?? '',
      car: {
        signs: country.cars?.signs ?? [],
        side: country.cars?.driving_side ?? '',
      },
      timezones: country.timezones ?? [],
      continents: country.continents ?? [],
      flags: {
        png: country.flag?.url_png ?? '',
        svg: country.flag?.url_svg ?? '',
      },
      coatOfArms: {},
      startOfWeek: country.date?.start_of_week ?? '',
      capitalInfo: {
        latlng: capitalCoordinates
          ? [capitalCoordinates.lat, capitalCoordinates.lng]
          : [],
      },
      postalCode: country.postal_code
        ? {
            format: country.postal_code.format ?? '',
            regex: country.postal_code.regex ?? '',
          }
        : undefined,
    };
  }
}
