import Papa from 'papaparse'

export const POS_MAP = {
  'Goalkeeper': 'GK',
  'Centre-Back': 'DF', 'Left-Back': 'DF', 'Right-Back': 'DF',
  'Defensive Midfield': 'MF', 'Central Midfield': 'MF', 'Attacking Midfield': 'MF',
  'Left Midfield': 'MF', 'Right Midfield': 'MF',
  'Left Winger': 'FW', 'Right Winger': 'FW', 'Centre-Forward': 'FW', 'Second Striker': 'FW',
}

export const POS_ES = {
  GK: 'Portero',
  DF: 'Defensa',
  MF: 'Centrocampista',
  FW: 'Delantero',
}

export async function loadPlayers() {
  return new Promise((resolve, reject) => {
    Papa.parse(`${import.meta.env.BASE_URL}data/bbdd_mundial_nacimiento_localizado.csv`, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      transformHeader: h => h.replace(/^﻿/, ''),
      complete: ({ data }) => resolve(data.filter(r => r.player_tm)),
      error: reject,
    })
  })
}

export function formatMV(value) {
  const v = Number(value)
  if (!value || isNaN(v)) return '—'
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(0)}M`
  if (v >= 1_000) return `€${Math.round(v / 1_000)}k`
  return `€${v}`
}

export function formatDOB(dob) {
  if (!dob) return '—'
  const parts = String(dob).split('-')
  if (parts.length !== 3) return dob
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

// Nombres de países en español (clave = nombre en inglés del CSV)
const COUNTRY_ES = {
  // Las 48 selecciones
  'Algeria':                          'Argelia',
  'Argentina':                        'Argentina',
  'Australia':                        'Australia',
  'Austria':                          'Austria',
  'Belgium':                          'Bélgica',
  'Bosnia-Herzegovina':               'Bosnia y Herzegovina',
  'Brazil':                           'Brasil',
  'Canada':                           'Canadá',
  'Cape Verde':                       'Cabo Verde',
  'Colombia':                         'Colombia',
  'Croatia':                          'Croacia',
  'Curaçao':                          'Curazao',
  'Netherlands Antilles':             'Curazao',
  'Czechia':                          'República Checa',
  'CSSR':                             'República Checa',
  'Democratic Republic of the Congo': 'RD del Congo',
  'Ecuador':                          'Ecuador',
  'Egypt':                            'Egipto',
  'England':                          'Inglaterra',
  'France':                           'Francia',
  'Germany':                          'Alemania',
  'Ghana':                            'Ghana',
  'Haiti':                            'Haití',
  'Iran':                             'Irán',
  'Iraq':                             'Irak',
  'Ivory Coast':                      'Costa de Marfil',
  'Japan':                            'Japón',
  'Jordan':                           'Jordania',
  'Mexico':                           'México',
  'Morocco':                          'Marruecos',
  'Netherlands':                      'Países Bajos',
  'New Zealand':                      'Nueva Zelanda',
  'Norway':                           'Noruega',
  'Panama':                           'Panamá',
  'Paraguay':                         'Paraguay',
  'Portugal':                         'Portugal',
  'Qatar':                            'Catar',
  'Saudi Arabia':                     'Arabia Saudí',
  'Scotland':                         'Escocia',
  'Senegal':                          'Senegal',
  'South Africa':                     'Sudáfrica',
  'South Korea':                      'República de Corea',
  'Spain':                            'España',
  'Sweden':                           'Suecia',
  'Switzerland':                      'Suiza',
  'Tunisia':                          'Túnez',
  'Turkiye':                          'Turquía',
  'United States':                    'Estados Unidos',
  'Uruguay':                          'Uruguay',
  'Uzbekistan':                       'Uzbekistán',

  // Países de nacimiento frecuentes (no clasificados)
  'Wales':                      'Gales',
  'Northern Ireland':           'Irlanda del Norte',
  'Ireland':                    'Irlanda',
  'Italy':                      'Italia',
  'Russia':                     'Rusia',
  'Ukraine':                    'Ucrania',
  'Poland':                     'Polonia',
  'Denmark':                    'Dinamarca',
  'Serbia':                     'Serbia',
  'Hungary':                    'Hungría',
  'Romania':                    'Rumanía',
  'Bulgaria':                   'Bulgaria',
  'Greece':                     'Grecia',
  'Turkey':                     'Turquía',
  'China':                      'China',
  'China PR':                   'China',
  'India':                      'India',
  'Indonesia':                  'Indonesia',
  'Nigeria':                    'Nigeria',
  'Cameroon':                   'Camerún',
  'Senegal':                    'Senegal',
  'Mali':                       'Malí',
  'Guinea':                     'Guinea',
  'Guinea-Bissau':              'Guinea-Bisáu',
  'Equatorial Guinea':          'Guinea Ecuatorial',
  'Gabon':                      'Gabón',
  'Congo':                      'Congo',
  'Angola':                     'Angola',
  'Mozambique':                 'Mozambique',
  'Zimbabwe':                   'Zimbabue',
  'Uganda':                     'Uganda',
  'Rwanda':                     'Ruanda',
  'Somalia':                    'Somalia',
  'Sudan':                      'Sudán',
  'South Sudan':                'Sudán del Sur',
  'Ethiopia':                   'Etiopía',
  'Tanzania':                   'Tanzania',
  'Kenya':                      'Kenia',
  'Zambia':                     'Zambia',
  'Malawi':                     'Malaui',
  'Botswana':                   'Botsuana',
  'Namibia':                    'Namibia',
  'Togo':                       'Togo',
  'Benin':                      'Benín',
  'Niger':                      'Níger',
  'Chad':                       'Chad',
  'Libya':                      'Libia',
  'Eritrea':                    'Eritrea',
  'Djibouti':                   'Yibuti',
  'Burkina Faso':               'Burkina Faso',
  'Comoros':                    'Comoras',
  'Madagascar':                 'Madagascar',
  'Venezuela':                  'Venezuela',
  'Chile':                      'Chile',
  'Bolivia':                    'Bolivia',
  'Peru':                       'Perú',
  'Cuba':                       'Cuba',
  'Jamaica':                    'Jamaica',
  'Dominican Republic':         'República Dominicana',
  'Honduras':                   'Honduras',
  'Guatemala':                  'Guatemala',
  'El Salvador':                'El Salvador',
  'Nicaragua':                  'Nicaragua',
  'Costa Rica':                 'Costa Rica',
  'Trinidad and Tobago':        'Trinidad y Tobago',
  'French Guiana':              'Guayana Francesa',
  'Suriname':                   'Surinam',
  'Guyana':                     'Guyana',
  'Martinique':                 'Martinica',
  'Guadeloupe':                 'Guadalupe',
  'United Kingdom':             'Reino Unido',
  'Israel':                     'Israel',
  'Palestine':                  'Palestina',
  'Lebanon':                    'Líbano',
  'Syria':                      'Siria',
  'United Arab Emirates':       'Emiratos Árabes Unidos',
  'Kuwait':                     'Kuwait',
  'Bahrain':                    'Baréin',
  'Oman':                       'Omán',
  'Yemen':                      'Yemen',
  'Kazakhstan':                 'Kazajistán',
  'Kyrgyzstan':                 'Kirguistán',
  'Tajikistan':                 'Tayikistán',
  'Turkmenistan':               'Turkmenistán',
  'Azerbaijan':                 'Azerbaiyán',
  'Georgia':                    'Georgia',
  'Armenia':                    'Armenia',
  'Belarus':                    'Bielorrusia',
  'Moldova':                    'Moldavia',
  'Slovakia':                   'Eslovaquia',
  'Slovenia':                   'Eslovenia',
  'North Macedonia':            'Macedonia del Norte',
  'Bosnia and Herzegovina':     'Bosnia y Herzegovina',
  'Montenegro':                 'Montenegro',
  'Kosovo':                     'Kosovo',
  'Albania':                    'Albania',
  'Finland':                    'Finlandia',
  'Estonia':                    'Estonia',
  'Latvia':                     'Letonia',
  'Lithuania':                  'Lituania',
  'Luxembourg':                 'Luxemburgo',
  'Iceland':                    'Islandia',
  'Vietnam':                    'Vietnam',
  'Thailand':                   'Tailandia',
  'Malaysia':                   'Malasia',
  'Philippines':                'Filipinas',
  'Singapore':                  'Singapur',
  'South Korea':                'República de Corea',
  'North Korea':                'Corea del Norte',
  'New Caledonia':              'Nueva Caledonia',
  'Papua New Guinea':           'Papúa Nueva Guinea',
  'Fiji':                       'Fiyi',
}

export function t(name) {
  if (!name) return name
  return COUNTRY_ES[name] ?? name
}

// ── Extranjeros: jugadores nacidos fuera del país que defienden ────────
// Equivalencias entre nombre de selección y posibles valores de birthplace_country
export const TEAM_BIRTH_EQUIV = {
  'Bosnia-Herzegovina':               ['Bosnia and Herzegovina', 'Bosnia-Herzegovina'],
  'Turkiye':                          ['Turkey', 'Turkiye', 'Türkiye'],
  'Czechia':                          ['Czech Republic', 'Czechia', 'CSSR'],
  'Democratic Republic of the Congo': ['Democratic Republic of the Congo', 'DR Congo', 'Congo DR', 'Zaire'],
  'Cape Verde':                       ['Cape Verde', 'Cabo Verde'],
  'Ivory Coast':                      ["Ivory Coast", "Côte d'Ivoire", "Cote d'Ivoire"],
  'South Korea':                      ['South Korea', 'Korea, Republic of', 'Republic of Korea', 'Korea, South'],
  'United States':                    ['United States', 'United States of America', 'USA'],
}

export const EX_YUGOSLAVIA = new Set(['Croatia', 'Bosnia-Herzegovina', 'Serbia', 'Slovenia',
                                       'North Macedonia', 'Montenegro', 'Kosovo'])
export const EX_ANTILLES   = new Set(['Curaçao'])

export function norm(s) {
  if (!s) return ''
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export function isForeign(p) {
  if (!p.birthplace_country) return false
  const b = norm(p.birthplace_country)
  if ((b.includes('yugoslavia') || b.includes('jugoslaw')) && EX_YUGOSLAVIA.has(p.team)) return false
  if (b.includes('netherlands antilles') && EX_ANTILLES.has(p.team)) return false
  const equiv = TEAM_BIRTH_EQUIV[p.team] ?? [p.team]
  return !equiv.some(c => norm(c) === b)
}

// Agrupa variantes del mismo país de nacimiento bajo el nombre de selección equivalente
// (p.ej. "Czech Republic"/"CSSR" -> "Czechia") para poder sumar flujos correctamente.
export function canonOrigin(country) {
  if (!country) return country
  for (const [team, equivs] of Object.entries(TEAM_BIRTH_EQUIV)) {
    if (equivs.some(e => norm(e) === norm(country))) return team
  }
  return country
}

// ── Banderas ─────────────────────────────────────────────────────────
export const COUNTRY_ISO2 = {
  'Afghanistan': 'AF', 'Albania': 'AL', 'Algeria': 'DZ', 'Angola': 'AO',
  'Argentina': 'AR', 'Armenia': 'AM', 'Australia': 'AU', 'Austria': 'AT',
  'Azerbaijan': 'AZ', 'Bahrain': 'BH', 'Belarus': 'BY', 'Belgium': 'BE',
  'Benin': 'BJ', 'Bolivia': 'BO', 'Bosnia and Herzegovina': 'BA',
  'Bosnia-Herzegovina': 'BA', 'Botswana': 'BW', 'Brazil': 'BR',
  'Bulgaria': 'BG', 'Burkina Faso': 'BF', 'Burundi': 'BI',
  'Cabo Verde': 'CV', 'Cambodia': 'KH', 'Cameroon': 'CM', 'Canada': 'CA',
  'Cape Verde': 'CV', 'Chad': 'TD', 'Chile': 'CL', 'China': 'CN',
  'China PR': 'CN', 'Colombia': 'CO', 'Comoros': 'KM', 'Congo': 'CG',
  'Costa Rica': 'CR', 'Croatia': 'HR', 'Cuba': 'CU', 'Curaçao': 'CW', 'Netherlands Antilles': 'CW',
  "Côte d'Ivoire": 'CI', "Cote d'Ivoire": 'CI', 'Ivory Coast': 'CI',
  'Czech Republic': 'CZ', 'Czechia': 'CZ', 'CSSR': 'CZ',
  'Democratic Republic of the Congo': 'CD', 'Dem. Rep. Congo': 'CD',
  'DR Congo': 'CD', 'Congo DR': 'CD',
  'Denmark': 'DK', 'Djibouti': 'DJ', 'Dominican Republic': 'DO',
  'Ecuador': 'EC', 'Egypt': 'EG', 'El Salvador': 'SV', 'England': 'GB',
  'Equatorial Guinea': 'GQ', 'Eritrea': 'ER', 'Estonia': 'EE',
  'Ethiopia': 'ET', 'Fiji': 'FJ', 'Finland': 'FI', 'France': 'FR',
  'French Guiana': 'GF', 'Gabon': 'GA', 'Georgia': 'GE', 'Germany': 'DE',
  'Ghana': 'GH', 'Greece': 'GR', 'Guadeloupe': 'GP', 'Guatemala': 'GT',
  'Guinea': 'GN', 'Guinea-Bissau': 'GW', 'Guyana': 'GY', 'Haiti': 'HT',
  'Honduras': 'HN', 'Hungary': 'HU', 'Iceland': 'IS', 'India': 'IN',
  'Indonesia': 'ID', 'Iran': 'IR', 'IR Iran': 'IR', 'Iraq': 'IQ',
  'Ireland': 'IE', 'Isle of Man': 'IM', 'Israel': 'IL', 'Italy': 'IT', 'Jamaica': 'JM',
  'Japan': 'JP', 'Jordan': 'JO', 'Kazakhstan': 'KZ', 'Kenya': 'KE',
  'Korea, Republic of': 'KR', 'Korea, South': 'KR', 'Korea Republic': 'KR',
  'Republic of Korea': 'KR', 'South Korea': 'KR',
  'Kuwait': 'KW', 'Kyrgyzstan': 'KG', 'Latvia': 'LV', 'Lebanon': 'LB',
  'Libya': 'LY', 'Lithuania': 'LT', 'Luxembourg': 'LU',
  'Madagascar': 'MG', 'Malawi': 'MW', 'Malaysia': 'MY', 'Mali': 'ML',
  'Martinique': 'MQ', 'Mauritania': 'MR', 'Mexico': 'MX', 'Moldova': 'MD',
  'Montenegro': 'ME', 'Morocco': 'MA', 'Mozambique': 'MZ', 'Namibia': 'NA',
  'Netherlands': 'NL', 'New Caledonia': 'NC', 'New Zealand': 'NZ',
  'Nicaragua': 'NI', 'Niger': 'NE', 'Nigeria': 'NG', 'North Korea': 'KP',
  'North Macedonia': 'MK', 'Norway': 'NO', 'Oman': 'OM', 'Pakistan': 'PK',
  'Palestine': 'PS', 'Panama': 'PA', 'Papua New Guinea': 'PG',
  'Paraguay': 'PY', 'Peru': 'PE', 'Philippines': 'PH', 'Poland': 'PL',
  'Portugal': 'PT', 'Qatar': 'QA', 'Réunion': 'RE', 'Romania': 'RO', 'Russia': 'RU',
  'Rwanda': 'RW', 'Saudi Arabia': 'SA', 'Scotland': 'GB', 'Senegal': 'SN',
  'Serbia': 'RS', 'Serbia and Montenegro': 'RS', 'Sierra Leone': 'SL', 'Singapore': 'SG',
  'Slovakia': 'SK', 'Slovenia': 'SI', 'Somalia': 'SO', 'South Africa': 'ZA',
  'South Sudan': 'SS', 'Spain': 'ES', 'Sudan': 'SD', 'Suriname': 'SR',
  'Sweden': 'SE', 'Switzerland': 'CH', 'Syria': 'SY', 'Tajikistan': 'TJ',
  'Tanzania': 'TZ', 'Thailand': 'TH', 'The Gambia': 'GM', 'Togo': 'TG',
  'Trinidad and Tobago': 'TT', 'Tunisia': 'TN', 'Turkey': 'TR',
  'Turkiye': 'TR', 'Türkiye': 'TR', 'Turkmenistan': 'TM', 'Uganda': 'UG',
  'Ukraine': 'UA', 'United Arab Emirates': 'AE', 'United Kingdom': 'GB',
  'United States': 'US', 'United States of America': 'US', 'USA': 'US',
  'Uruguay': 'UY', 'Uzbekistan': 'UZ', 'Venezuela': 'VE', 'Vietnam': 'VN',
  'Wales': 'GB', 'Yemen': 'YE', 'Zambia': 'ZM', 'Zimbabwe': 'ZW', 'Zaire': 'CD',
}

export function flagUrl(country) {
  const iso2 = COUNTRY_ISO2[country]
  if (!iso2) return null
  return `https://flagcdn.com/16x12/${iso2.toLowerCase()}.png`
}
