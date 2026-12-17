// Forma cruda de la respuesta de la API REST Countries v5
// https://api.restcountries.com/countries/v5

export interface ApiCountryListResponse {
  data: {
    objects: ApiCountry[];
    meta: {
      total: number;
      count: number;
      limit: number;
      offset: number;
      more: boolean;
    };
  };
}

export interface ApiCountry {
  names: ApiNames;
  codes: ApiCodes;
  capitals?: ApiCapital[];
  flag?: ApiFlag;
  region?: string;
  subregion?: string;
  area?: ApiArea;
  borders?: string[];
  calling_codes?: string[];
  cars?: ApiCars;
  classification?: ApiClassification;
  continents?: string[];
  coordinates?: ApiCoordinates;
  currencies?: ApiCurrency[];
  date?: ApiDate;
  demonyms?: ApiDemonyms;
  economy?: ApiEconomy;
  languages?: ApiLanguage[];
  landlocked?: boolean;
  links?: ApiLinks;
  population?: number;
  postal_code?: ApiPostalCode;
  timezones?: string[];
  tlds?: string[];
}

export interface ApiNames {
  common: string;
  official: string;
  alternates?: string[];
  native?: { [key: string]: ApiTranslation };
  translations?: { [key: string]: ApiTranslation };
}

export interface ApiTranslation {
  common: string;
  official: string;
}

export interface ApiCodes {
  alpha_2?: string;
  alpha_3?: string;
  ccn3?: string;
  cioc?: string;
  fifa?: string;
}

export interface ApiCapital {
  name: string;
  coordinates?: ApiCoordinates;
}

export interface ApiCoordinates {
  lat: number;
  lng: number;
}

export interface ApiFlag {
  emoji?: string;
  url_png?: string;
  url_svg?: string;
}

export interface ApiArea {
  kilometers?: number;
  miles?: number;
}

export interface ApiCurrency {
  code: string;
  name: string;
  symbol?: string;
}

export interface ApiLanguage {
  iso639_1?: string;
  iso639_2b?: string;
  iso639_3?: string;
  bcp47?: string;
  name: string;
}

export interface ApiCars {
  driving_side?: string;
  signs?: string[];
}

export interface ApiLinks {
  google_maps?: string;
  open_street_maps?: string;
}

export interface ApiEconomy {
  gini_coefficient?: { [key: string]: number };
}

export interface ApiDate {
  start_of_week?: string;
}

export interface ApiPostalCode {
  format?: string;
  regex?: string;
}

export interface ApiClassification {
  sovereign?: boolean;
  un_member?: boolean;
  iso_status?: string;
}

export interface ApiDemonyms {
  eng?: ApiEng;
  fra?: ApiEng;
}

export interface ApiEng {
  f: string;
  m: string;
}