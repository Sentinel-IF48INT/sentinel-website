/**
 * SENTINEL — Full Global Country Index (ISO-3166)
 *
 * Tier 2 fallback index (~195+ countries & key travel territories) used alongside
 * the 15-country curated benchmark catalog (`DESTINATION_CATALOG`, Tier 1).
 * Safe to import in both Server Components / API routes and Client Components.
 */

export interface GlobalCountryEntry {
  iso2: string;
  iso3: string;
  slug: string;
  nameEn: string;
  nameId: string;
  region: string;
  capital: string;
  lng: number;
  lat: number;
  aliases: string[];
}

type CompactCountryRow = readonly [
  iso2: string,
  iso3: string,
  nameEn: string,
  nameId: string,
  region: string,
  capital: string,
  lng: number,
  lat: number,
  extraAliases?: readonly string[],
];

const RAW_GLOBAL_COUNTRIES: readonly CompactCountryRow[] = [
  ["AF", "AFG", "Afghanistan", "Afganistan", "South Asia", "Kabul", 69.21, 34.55],
  ["AL", "ALB", "Albania", "Albania", "Europe", "Tirana", 19.82, 41.33],
  ["DZ", "DZA", "Algeria", "Aljazair", "North Africa", "Algiers", 3.06, 36.75],
  ["AD", "AND", "Andorra", "Andorra", "Europe", "Andorra la Vella", 1.52, 42.51],
  ["AO", "AGO", "Angola", "Angola", "Sub-Saharan Africa", "Luanda", 13.23, -8.84],
  ["AG", "ATG", "Antigua and Barbuda", "Antigua dan Barbuda", "Caribbean", "St. John's", -61.85, 17.12],
  ["AR", "ARG", "Argentina", "Argentina", "South America", "Buenos Aires", -58.38, -34.6],
  ["AM", "ARM", "Armenia", "Armenia", "Caucasus", "Yerevan", 44.51, 40.18],
  ["AU", "AUS", "Australia", "Australia", "Oceania", "Canberra", 149.13, -35.28, ["aus", "aussie"]],
  ["AT", "AUT", "Austria", "Austria", "Europe", "Vienna", 16.37, 48.21, ["wina"]],
  ["AZ", "AZE", "Azerbaijan", "Azerbaijan", "Caucasus", "Baku", 49.87, 40.41],
  ["BS", "BHS", "Bahamas", "Bahama", "Caribbean", "Nassau", -77.35, 25.04],
  ["BH", "BHR", "Bahrain", "Bahrain", "Middle East", "Manama", 50.58, 26.23],
  ["BD", "BGD", "Bangladesh", "Bangladesh", "South Asia", "Dhaka", 90.41, 23.81],
  ["BB", "BRB", "Barbados", "Barbados", "Caribbean", "Bridgetown", -59.61, 13.1],
  ["BY", "BLR", "Belarus", "Belarus", "Europe", "Minsk", 27.57, 53.9],
  ["BE", "BEL", "Belgium", "Belgia", "Europe", "Brussels", 4.35, 50.85, ["brussels"]],
  ["BZ", "BLZ", "Belize", "Belize", "Central America", "Belmopan", -88.77, 17.25],
  ["BJ", "BEN", "Benin", "Benin", "West Africa", "Porto-Novo", 2.63, 6.5],
  ["BT", "BTN", "Bhutan", "Bhutan", "South Asia", "Thimphu", 89.64, 27.47],
  ["BO", "BOL", "Bolivia", "Bolivia", "South America", "La Paz", -68.15, -16.5],
  ["BA", "BIH", "Bosnia and Herzegovina", "Bosnia dan Herzegovina", "Europe", "Sarajevo", 18.41, 43.86, ["bosnia"]],
  ["BW", "BWA", "Botswana", "Botswana", "Southern Africa", "Gaborone", 25.92, -24.63],
  ["BR", "BRA", "Brazil", "Brasil", "South America", "Brasília", -47.88, -15.79, ["rio", "sao paulo"]],
  ["BN", "BRN", "Brunei", "Brunei Darussalam", "Southeast Asia", "Bandar Seri Begawan", 114.94, 4.9],
  ["BG", "BGR", "Bulgaria", "Bulgaria", "Europe", "Sofia", 23.32, 42.7],
  ["BF", "BFA", "Burkina Faso", "Burkina Faso", "West Africa", "Ouagadougou", -1.52, 12.37],
  ["BI", "BDI", "Burundi", "Burundi", "East Africa", "Gitega", 29.93, -3.43],
  ["CV", "CPV", "Cabo Verde", "Tanjung Verde", "West Africa", "Praia", -23.51, 14.93, ["cape verde"]],
  ["KH", "KHM", "Cambodia", "Kamboja", "Southeast Asia", "Phnom Penh", 104.92, 11.56],
  ["CM", "CMR", "Cameroon", "Kamerun", "Central Africa", "Yaoundé", 11.52, 3.85],
  ["CA", "CAN", "Canada", "Kanada", "North America", "Ottawa", -75.7, 45.42, ["toronto", "vancouver"]],
  ["CF", "CAF", "Central African Republic", "Republik Afrika Tengah", "Central Africa", "Bangui", 18.56, 4.39, ["car"]],
  ["TD", "TCD", "Chad", "Chad", "Central Africa", "N'Djamena", 15.05, 12.13],
  ["CL", "CHL", "Chile", "Chili", "South America", "Santiago", -70.67, -33.45],
  ["CN", "CHN", "China", "Tiongkok", "East Asia", "Beijing", 116.41, 39.9, ["cina", "prc", "shanghai"]],
  ["CO", "COL", "Colombia", "Kolombia", "South America", "Bogotá", -74.07, 4.71],
  ["KM", "COM", "Comoros", "Komoro", "East Africa", "Moroni", 43.26, -11.7],
  ["CG", "COG", "Congo", "Kongo", "Central Africa", "Brazzaville", 15.28, -4.27],
  ["CD", "COD", "DR Congo", "Republik Demokratik Kongo", "Central Africa", "Kinshasa", 15.31, -4.32, ["drc", "zaire"]],
  ["CR", "CRI", "Costa Rica", "Kosta Rika", "Central America", "San José", -84.09, 9.93],
  ["CI", "CIV", "Côte d'Ivoire", "Pantai Gading", "West Africa", "Yamoussoukro", -5.28, 6.82, ["ivory coast"]],
  ["HR", "HRV", "Croatia", "Kroasia", "Europe", "Zagreb", 15.98, 45.81],
  ["CU", "CUB", "Cuba", "Kuba", "Caribbean", "Havana", -82.37, 23.11],
  ["CY", "CYP", "Cyprus", "Siprus", "Europe", "Nicosia", 33.38, 35.19],
  ["CZ", "CZE", "Czechia", "Ceko", "Europe", "Prague", 14.44, 50.08, ["czech republic", "prague", "praha"]],
  ["DK", "DNK", "Denmark", "Denmark", "Europe", "Copenhagen", 12.57, 55.68],
  ["DJ", "DJI", "Djibouti", "Jibuti", "East Africa", "Djibouti", 43.15, 11.59],
  ["DM", "DMA", "Dominica", "Dominika", "Caribbean", "Roseau", -61.39, 15.3],
  ["DO", "DOM", "Dominican Republic", "Republik Dominika", "Caribbean", "Santo Domingo", -69.93, 18.49],
  ["EC", "ECU", "Ecuador", "Ekuador", "South America", "Quito", -78.47, -0.18],
  ["EG", "EGY", "Egypt", "Mesir", "Middle East & North Africa", "Cairo", 31.24, 30.04, ["kairo"]],
  ["SV", "SLV", "El Salvador", "El Salvador", "Central America", "San Salvador", -89.22, 13.69],
  ["GQ", "GNQ", "Equatorial Guinea", "Guinea Khatulistiwa", "Central Africa", "Malabo", 8.78, 3.75],
  ["ER", "ERI", "Eritrea", "Eritrea", "East Africa", "Asmara", 38.93, 15.33],
  ["EE", "EST", "Estonia", "Estonia", "Europe", "Tallinn", 24.75, 59.44],
  ["SZ", "SWZ", "Eswatini", "Eswatini", "Southern Africa", "Mbabane", 31.13, -26.31, ["swaziland"]],
  ["ET", "ETH", "Ethiopia", "Etiopia", "East Africa", "Addis Ababa", 38.75, 9.03],
  ["FJ", "FJI", "Fiji", "Fiji", "Oceania", "Suva", 178.44, -18.14],
  ["FI", "FIN", "Finland", "Finlandia", "Europe", "Helsinki", 24.94, 60.17],
  ["FR", "FRA", "France", "Prancis", "Europe", "Paris", 2.35, 48.86, ["perancis"]],
  ["GA", "GAB", "Gabon", "Gabon", "Central Africa", "Libreville", 9.45, 0.39],
  ["GM", "GMB", "Gambia", "Gambia", "West Africa", "Banjul", -16.58, 13.45],
  ["GE", "GEO", "Georgia", "Georgia", "Caucasus", "Tbilisi", 44.78, 41.72],
  ["DE", "DEU", "Germany", "Jerman", "Europe", "Berlin", 13.4, 52.52, ["deutschland", "munich", "frankfurt"]],
  ["GH", "GHA", "Ghana", "Ghana", "West Africa", "Accra", -0.19, 5.6],
  ["GR", "GRC", "Greece", "Yunani", "Europe", "Athens", 23.73, 37.98, ["athena"]],
  ["GD", "GRD", "Grenada", "Grenada", "Caribbean", "St. George's", -61.75, 12.05],
  ["GT", "GTM", "Guatemala", "Guatemala", "Central America", "Guatemala City", -90.51, 14.63],
  ["GN", "GIN", "Guinea", "Guinea", "West Africa", "Conakry", -13.68, 9.51],
  ["GW", "GNB", "Guinea-Bissau", "Guinea-Bissau", "West Africa", "Bissau", -15.6, 11.86],
  ["GY", "GUY", "Guyana", "Guyana", "South America", "Georgetown", -58.16, 6.8],
  ["HT", "HTI", "Haiti", "Haiti", "Caribbean", "Port-au-Prince", -72.34, 18.54],
  ["HN", "HND", "Honduras", "Honduras", "Central America", "Tegucigalpa", -87.21, 14.07],
  ["HK", "HKG", "Hong Kong", "Hong Kong", "East Asia", "Hong Kong", 114.17, 22.32, ["hk"]],
  ["HU", "HUN", "Hungary", "Hungaria", "Europe", "Budapest", 19.04, 47.5],
  ["IS", "ISL", "Iceland", "Islandia", "Europe", "Reykjavík", -21.94, 64.15],
  ["IN", "IND", "India", "India", "South Asia", "New Delhi", 77.21, 28.61, ["mumbai", "delhi"]],
  ["ID", "IDN", "Indonesia", "Indonesia", "Southeast Asia", "Jakarta", 106.85, -6.21, ["ri"]],
  ["IR", "IRN", "Iran", "Iran", "Middle East", "Tehran", 51.39, 35.69],
  ["IQ", "IRQ", "Iraq", "Irak", "Middle East", "Baghdad", 44.36, 33.31],
  ["IE", "IRL", "Ireland", "Irlandia", "Europe", "Dublin", -6.26, 53.35],
  ["IL", "ISR", "Israel", "Israel", "Middle East", "Jerusalem", 35.21, 31.77, ["tel aviv"]],
  ["IT", "ITA", "Italy", "Italia", "Europe", "Rome", 12.5, 41.9, ["roma", "milan"]],
  ["JM", "JAM", "Jamaica", "Jamaika", "Caribbean", "Kingston", -76.79, 18.0],
  ["JP", "JPN", "Japan", "Jepang", "East Asia", "Tokyo", 139.69, 35.69, ["nihon", "osaka", "kyoto"]],
  ["JO", "JOR", "Jordan", "Yordania", "Middle East", "Amman", 35.93, 31.95],
  ["KZ", "KAZ", "Kazakhstan", "Kazakhstan", "Central Asia", "Astana", 71.45, 51.17],
  ["KE", "KEN", "Kenya", "Kenya", "East Africa", "Nairobi", 36.82, -1.29],
  ["KI", "KIR", "Kiribati", "Kiribati", "Oceania", "Tarawa", 173.0, 1.33],
  ["KP", "PRK", "North Korea", "Korea Utara", "East Asia", "Pyongyang", 125.76, 39.04, ["dprk", "korut"]],
  ["KR", "KOR", "South Korea", "Korea Selatan", "East Asia", "Seoul", 126.98, 37.57, ["korea", "korsel", "rok"]],
  ["KW", "KWT", "Kuwait", "Kuwait", "Middle East", "Kuwait City", 47.98, 29.38],
  ["KG", "KGZ", "Kyrgyzstan", "Kirgizstan", "Central Asia", "Bishkek", 74.57, 42.87],
  ["LA", "LAO", "Laos", "Laos", "Southeast Asia", "Vientiane", 102.63, 17.97],
  ["LV", "LVA", "Latvia", "Latvia", "Europe", "Riga", 24.11, 56.95],
  ["LB", "LBN", "Lebanon", "Lebanon", "Middle East", "Beirut", 35.5, 33.89],
  ["LS", "LSO", "Lesotho", "Lesotho", "Southern Africa", "Maseru", 27.48, -29.32],
  ["LR", "LBR", "Liberia", "Liberia", "West Africa", "Monrovia", -10.8, 6.3],
  ["LY", "LBY", "Libya", "Libya", "North Africa", "Tripoli", 13.19, 32.89],
  ["LI", "LIE", "Liechtenstein", "Liechtenstein", "Europe", "Vaduz", 9.52, 47.14],
  ["LT", "LTU", "Lithuania", "Lituania", "Europe", "Vilnius", 25.28, 54.69],
  ["LU", "LUX", "Luxembourg", "Luksemburg", "Europe", "Luxembourg", 6.13, 49.61],
  ["MO", "MAC", "Macau", "Makau", "East Asia", "Macau", 113.54, 22.2],
  ["MG", "MDG", "Madagascar", "Madagaskar", "East Africa", "Antananarivo", 47.52, -18.88],
  ["MW", "MWI", "Malawi", "Malawi", "Southern Africa", "Lilongwe", 33.77, -13.98],
  ["MY", "MYS", "Malaysia", "Malaysia", "Southeast Asia", "Kuala Lumpur", 101.69, 3.14, ["kl", "penang"]],
  ["MV", "MDV", "Maldives", "Maladewa", "South Asia", "Malé", 73.51, 4.18],
  ["ML", "MLI", "Mali", "Mali", "West Africa", "Bamako", -8.0, 12.64],
  ["MT", "MLT", "Malta", "Malta", "Europe", "Valletta", 14.51, 35.9],
  ["MH", "MHL", "Marshall Islands", "Kepulauan Marshall", "Oceania", "Majuro", 171.38, 7.09],
  ["MR", "MRT", "Mauritania", "Mauritania", "West Africa", "Nouakchott", -15.96, 18.07],
  ["MU", "MUS", "Mauritius", "Mauritius", "East Africa", "Port Louis", 57.5, -20.16],
  ["MX", "MEX", "Mexico", "Meksiko", "North America", "Mexico City", -99.13, 19.43],
  ["FM", "FSM", "Micronesia", "Mikronesia", "Oceania", "Palikir", 158.16, 6.92],
  ["MD", "MDA", "Moldova", "Moldova", "Europe", "Chișinău", 28.86, 47.01],
  ["MC", "MCO", "Monaco", "Monako", "Europe", "Monaco", 7.42, 43.74],
  ["MN", "MNG", "Mongolia", "Mongolia", "East Asia", "Ulaanbaatar", 106.92, 47.92],
  ["ME", "MNE", "Montenegro", "Montenegro", "Europe", "Podgorica", 19.26, 42.44],
  ["MA", "MAR", "Morocco", "Maroko", "North Africa", "Rabat", -6.85, 34.02, ["casablanca", "marrakesh"]],
  ["MZ", "MOZ", "Mozambique", "Mozambik", "Southern Africa", "Maputo", 32.57, -25.97],
  ["MM", "MMR", "Myanmar", "Myanmar", "Southeast Asia", "Naypyidaw", 96.08, 19.76, ["burma", "yangon"]],
  ["NA", "NAM", "Namibia", "Namibia", "Southern Africa", "Windhoek", 17.07, -22.56],
  ["NR", "NRU", "Nauru", "Nauru", "Oceania", "Yaren", 166.92, -0.55],
  ["NP", "NPL", "Nepal", "Nepal", "South Asia", "Kathmandu", 85.32, 27.72],
  ["NL", "NLD", "Netherlands", "Belanda", "Europe", "Amsterdam", 4.9, 52.37, ["holland", "amsterdam"]],
  ["NZ", "NZL", "New Zealand", "Selandia Baru", "Oceania", "Wellington", 174.78, -41.29, ["nz", "auckland"]],
  ["NI", "NIC", "Nicaragua", "Nikaragua", "Central America", "Managua", -86.25, 12.14],
  ["NE", "NER", "Niger", "Niger", "West Africa", "Niamey", 2.13, 13.51],
  ["NG", "NGA", "Nigeria", "Nigeria", "West Africa", "Abuja", 7.49, 9.08],
  ["MK", "MKD", "North Macedonia", "Makedonia Utara", "Europe", "Skopje", 21.43, 42.0],
  ["NO", "NOR", "Norway", "Norwegia", "Europe", "Oslo", 10.75, 59.91],
  ["OM", "OMN", "Oman", "Oman", "Middle East", "Muscat", 58.38, 23.59],
  ["PK", "PAK", "Pakistan", "Pakistan", "South Asia", "Islamabad", 73.05, 33.68],
  ["PW", "PLW", "Palau", "Palau", "Oceania", "Ngerulmud", 134.62, 7.5],
  ["PS", "PSE", "Palestine", "Palestina", "Middle East", "Ramallah", 35.2, 31.9],
  ["PA", "PAN", "Panama", "Panama", "Central America", "Panama City", -79.52, 8.98],
  ["PG", "PNG", "Papua New Guinea", "Papua Nugini", "Oceania", "Port Moresby", 147.18, -9.44, ["png"]],
  ["PY", "PRY", "Paraguay", "Paraguay", "South America", "Asunción", -57.64, -25.26],
  ["PE", "PER", "Peru", "Peru", "South America", "Lima", -77.04, -12.05],
  ["PH", "PHL", "Philippines", "Filipina", "Southeast Asia", "Manila", 120.98, 14.6],
  ["PL", "POL", "Poland", "Polandia", "Europe", "Warsaw", 21.01, 52.23, ["warsawa"]],
  ["PT", "PRT", "Portugal", "Portugal", "Europe", "Lisbon", -9.14, 38.72, ["lisboa"]],
  ["QA", "QAT", "Qatar", "Qatar", "Middle East", "Doha", 51.53, 25.29],
  ["RO", "ROU", "Romania", "Rumania", "Europe", "Bucharest", 26.1, 44.43],
  ["RU", "RUS", "Russia", "Rusia", "Europe & North Asia", "Moscow", 37.62, 55.76, ["moskow"]],
  ["RW", "RWA", "Rwanda", "Rwanda", "East Africa", "Kigali", 30.06, -1.94],
  ["KN", "KNA", "Saint Kitts and Nevis", "Saint Kitts dan Nevis", "Caribbean", "Basseterre", -62.72, 17.3],
  ["LC", "LCA", "Saint Lucia", "Saint Lucia", "Caribbean", "Castries", -60.99, 14.01],
  ["VC", "VCT", "Saint Vincent and the Grenadines", "Saint Vincent dan Grenadines", "Caribbean", "Kingstown", -61.23, 13.16],
  ["WS", "WSM", "Samoa", "Samoa", "Oceania", "Apia", -171.76, -13.83],
  ["SM", "SMR", "San Marino", "San Marino", "Europe", "San Marino", 12.46, 43.94],
  ["ST", "STP", "São Tomé and Príncipe", "Sao Tome dan Principe", "Central Africa", "São Tomé", 6.73, 0.34],
  ["SA", "SAU", "Saudi Arabia", "Arab Saudi", "Middle East", "Riyadh", 46.68, 24.71, ["ksa", "mekah", "madinah", "jeddah"]],
  ["SN", "SEN", "Senegal", "Senegal", "West Africa", "Dakar", -17.44, 14.69],
  ["RS", "SRB", "Serbia", "Serbia", "Europe", "Belgrade", 20.45, 44.79],
  ["SC", "SYC", "Seychelles", "Seychelles", "East Africa", "Victoria", 55.45, -4.62],
  ["SL", "SLE", "Sierra Leone", "Sierra Leone", "West Africa", "Freetown", -13.23, 8.47],
  ["SG", "SGP", "Singapore", "Singapura", "Southeast Asia", "Singapore", 103.82, 1.35],
  ["SK", "SVK", "Slovakia", "Slowakia", "Europe", "Bratislava", 17.11, 48.15],
  ["SI", "SVN", "Slovenia", "Slovenia", "Europe", "Ljubljana", 14.51, 46.06],
  ["SB", "SLB", "Solomon Islands", "Kepulauan Solomon", "Oceania", "Honiara", 159.95, -9.43],
  ["SO", "SOM", "Somalia", "Somalia", "East Africa", "Mogadishu", 45.34, 2.05],
  ["ZA", "ZAF", "South Africa", "Afrika Selatan", "Southern Africa", "Pretoria", 28.23, -25.75, ["cape town", "johannesburg"]],
  ["SS", "SSD", "South Sudan", "Sudan Selatan", "East Africa", "Juba", 31.58, 4.86],
  ["ES", "ESP", "Spain", "Spanyol", "Europe", "Madrid", -3.7, 40.42, ["barcelona"]],
  ["LK", "LKA", "Sri Lanka", "Sri Lanka", "South Asia", "Colombo", 79.86, 6.93],
  ["SD", "SDN", "Sudan", "Sudan", "North Africa", "Khartoum", 32.56, 15.5],
  ["SR", "SUR", "Suriname", "Suriname", "South America", "Paramaribo", -55.2, 5.85],
  ["SE", "SWE", "Sweden", "Swedia", "Europe", "Stockholm", 18.07, 59.33],
  ["CH", "CHE", "Switzerland", "Swiss", "Europe", "Bern", 7.45, 46.95, ["zurich", "geneva"]],
  ["SY", "SYR", "Syria", "Suriah", "Middle East", "Damascus", 36.28, 33.51],
  ["TW", "TWN", "Taiwan", "Taiwan", "East Asia", "Taipei", 121.56, 25.03],
  ["TJ", "TJK", "Tajikistan", "Tajikistan", "Central Asia", "Dushanbe", 68.78, 38.56],
  ["TZ", "TZA", "Tanzania", "Tanzania", "East Africa", "Dodoma", 35.74, -6.16],
  ["TH", "THA", "Thailand", "Thailand", "Southeast Asia", "Bangkok", 100.5, 13.76, ["siam"]],
  ["TL", "TLS", "Timor-Leste", "Timor Leste", "Southeast Asia", "Dili", 125.57, -8.56, ["east timor"]],
  ["TG", "TGO", "Togo", "Togo", "West Africa", "Lomé", 1.22, 6.13],
  ["TO", "TON", "Tonga", "Tonga", "Oceania", "Nuku'alofa", -175.2, -21.14],
  ["TT", "TTO", "Trinidad and Tobago", "Trinidad dan Tobago", "Caribbean", "Port of Spain", -61.51, 10.66],
  ["TN", "TUN", "Tunisia", "Tunisia", "North Africa", "Tunis", 10.18, 36.81],
  ["TR", "TUR", "Turkey", "Turki", "Middle East & Europe", "Ankara", 32.86, 39.93, ["turkiye", "istanbul"]],
  ["TM", "TKM", "Turkmenistan", "Turkmenistan", "Central Asia", "Ashgabat", 58.38, 37.96],
  ["TV", "TUV", "Tuvalu", "Tuvalu", "Oceania", "Funafuti", 179.2, -8.52],
  ["UG", "UGA", "Uganda", "Uganda", "East Africa", "Kampala", 32.58, 0.35],
  ["UA", "UKR", "Ukraine", "Ukraina", "Europe", "Kyiv", 30.52, 50.45, ["kiev"]],
  ["AE", "ARE", "United Arab Emirates", "Uni Emirat Arab", "Middle East", "Abu Dhabi", 54.37, 24.45, ["uae", "dubai", "uea"]],
  ["GB", "GBR", "United Kingdom", "Inggris", "Europe", "London", -0.13, 51.51, ["uk", "britain", "england", "britania"]],
  ["US", "USA", "United States", "Amerika Serikat", "North America", "Washington, D.C.", -77.04, 38.91, ["usa", "america", "as", "amerika"]],
  ["UY", "URY", "Uruguay", "Uruguay", "South America", "Montevideo", -56.16, -34.9],
  ["UZ", "UZB", "Uzbekistan", "Uzbekistan", "Central Asia", "Tashkent", 69.24, 41.3],
  ["VU", "VUT", "Vanuatu", "Vanuatu", "Oceania", "Port Vila", 168.32, -17.73],
  ["VA", "VAT", "Vatican City", "Vatikan", "Europe", "Vatican City", 12.45, 41.9, ["holy see"]],
  ["VE", "VEN", "Venezuela", "Venezuela", "South America", "Caracas", -66.9, 10.48],
  ["VN", "VNM", "Vietnam", "Vietnam", "Southeast Asia", "Hanoi", 105.83, 21.03, ["ho chi minh"]],
  ["YE", "YEM", "Yemen", "Yaman", "Middle East", "Sana'a", 44.19, 15.37],
  ["ZM", "ZMB", "Zambia", "Zambia", "Southern Africa", "Lusaka", 28.28, -15.42],
  ["ZW", "ZWE", "Zimbabwe", "Zimbabwe", "Southern Africa", "Harare", 31.05, -17.83],
];

export const GLOBAL_COUNTRIES: GlobalCountryEntry[] = RAW_GLOBAL_COUNTRIES.map(
  ([iso2, iso3, nameEn, nameId, region, capital, lng, lat, extra]) => ({
    iso2,
    iso3,
    slug: iso3.toLowerCase(),
    nameEn,
    nameId,
    region,
    capital,
    lng,
    lat,
    aliases: Array.from(
      new Set([
        nameEn.toLowerCase(),
        nameId.toLowerCase(),
        iso2.toLowerCase(),
        iso3.toLowerCase(),
        capital.toLowerCase(),
        ...(extra ?? []).map((a) => a.toLowerCase()),
      ]),
    ),
  }),
);

export function normalizeCountryQuery(q: string): string {
  return q.trim().replace(/\s+/g, " ").toLowerCase();
}

export function findGlobalCountry(query: string): GlobalCountryEntry | undefined {
  const norm = normalizeCountryQuery(query);
  if (!norm) return undefined;

  // 1. Exact match on nameEn, nameId, iso2, iso3, slug, or aliases
  const exact = GLOBAL_COUNTRIES.find(
    (c) =>
      c.nameEn.toLowerCase() === norm ||
      c.nameId.toLowerCase() === norm ||
      c.iso2.toLowerCase() === norm ||
      c.iso3.toLowerCase() === norm ||
      c.slug === norm ||
      c.aliases.includes(norm),
  );
  if (exact) return exact;

  // 2. Prefix match (min 3 chars so short typos don't wildly misfire)
  if (norm.length >= 3) {
    const prefix = GLOBAL_COUNTRIES.find(
      (c) =>
        c.nameEn.toLowerCase().startsWith(norm) ||
        c.nameId.toLowerCase().startsWith(norm) ||
        c.aliases.some((a) => a.startsWith(norm)),
    );
    if (prefix) return prefix;
  }

  return undefined;
}

export interface SearchableCountryItem {
  id: string;
  iso: string;
  iso3: string;
  nameEn: string;
  nameId: string;
  capital: string;
  region: string;
  lng: number;
  lat: number;
  riskLevel?: 1 | 2 | 3 | 4;
  isCurated: boolean;
  aliases: string[];
}

/**
 * Ranked search across Tier 1 (15 curated countries) and Tier 2 (all global countries).
 * Tier 1 curated destinations are always boosted ahead of Tier 2 matches.
 */
export function rankCountrySuggestions(
  query: string,
  curated: SearchableCountryItem[],
  limit = 8,
): SearchableCountryItem[] {
  const norm = normalizeCountryQuery(query);
  const curatedByIso = new Map(curated.map((c) => [c.iso.toUpperCase(), c]));

  const merged: SearchableCountryItem[] = [
    ...curated,
    ...GLOBAL_COUNTRIES.filter((g) => !curatedByIso.has(g.iso2.toUpperCase())).map(
      (g) => ({
        id: g.slug,
        iso: g.iso2,
        iso3: g.iso3,
        nameEn: g.nameEn,
        nameId: g.nameId,
        capital: g.capital,
        region: g.region,
        lng: g.lng,
        lat: g.lat,
        isCurated: false,
        aliases: g.aliases,
      }),
    ),
  ];

  if (!norm) {
    return curated.slice(0, limit);
  }

  const scored = merged
    .map((item) => {
      const en = item.nameEn.toLowerCase();
      const id = item.nameId.toLowerCase();
      const iso2 = item.iso.toLowerCase();
      const iso3 = item.iso3.toLowerCase();
      const cap = item.capital.toLowerCase();

      let score = 0;
      if (en === norm || id === norm || iso2 === norm || iso3 === norm) {
        score = 100;
      } else if (item.aliases.includes(norm)) {
        score = 90;
      } else if (en.startsWith(norm) || id.startsWith(norm)) {
        score = 75;
      } else if (item.aliases.some((a) => a.startsWith(norm))) {
        score = 60;
      } else if (
        en.includes(norm) ||
        id.includes(norm) ||
        cap.includes(norm) ||
        item.aliases.some((a) => a.includes(norm))
      ) {
        score = 40;
      }

      if (score === 0) return null;
      // Boost Tier 1 (15-country curated whitelist)
      if (item.isCurated) score += 25;
      return { item, score };
    })
    .filter((x): x is { item: SearchableCountryItem; score: number } => x !== null)
    .sort((a, b) => b.score - a.score || a.item.nameEn.localeCompare(b.item.nameEn));

  return scored.slice(0, limit).map((s) => s.item);
}
