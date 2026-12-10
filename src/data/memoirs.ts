/**
 * Memoirs from the Psych Ward — book metadata and the where-to-buy directory.
 *
 * Every retailer link is ISBN-based, so a shop that does not stock the title
 * still lands the reader on its own search results rather than a dead page.
 */

export const BOOK = {
  title: "Memoirs from the Psych Ward",
  author: "Hatake Hugo",
  legalName: "Ernst-William Hertz",
  edition: "Second Edition",
  pages: 326,
  year: 2025,
  isbn13: "978-1967109081",
  isbn10: "1967109087",
  /** What the publishing company says about it — quoted as such on the page. */
  publisherBlurb:
    "A raw autobiographical journey from the childhood schoolyards of Ystad to high-security institutional corridors.",
  playableUrl: "https://hatake-memoirs.vercel.app",
} as const;

export type MemoirCountryCode =
  | "SE"
  | "US"
  | "UK"
  | "DE"
  | "DK"
  | "NO"
  | "NL"
  | "GLOBAL";

export interface MemoirBookstore {
  id: string;
  name: string;
  countryCode: MemoirCountryCode;
  countryName: string;
  flag: string;
  url: string;
  formats: string[];
  currency: string;
  notes: string;
  featured?: boolean;
}

export const MEMOIR_COUNTRIES: {
  code: "ALL" | MemoirCountryCode;
  name: string;
  flag: string;
}[] = [
  { code: "ALL", name: "All stores", flag: "🌍" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "UK", name: "United Kingdom", flag: "🇬🇧" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "DK", name: "Denmark", flag: "🇩🇰" },
  { code: "NO", name: "Norway", flag: "🇳🇴" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "GLOBAL", name: "International", flag: "🌐" },
];

export const MEMOIR_BOOKSTORES: MemoirBookstore[] = [
  // Sweden
  {
    id: "amazon-se",
    name: "Amazon Sverige",
    countryCode: "SE",
    countryName: "Sweden",
    flag: "🇸🇪",
    url: "https://www.amazon.se/s?k=9781967109081",
    formats: ["Paperback", "Kindle"],
    currency: "SEK",
    notes: "Prime shipping across Sweden and the Nordics",
    featured: true,
  },
  {
    id: "bokus",
    name: "Bokus",
    countryCode: "SE",
    countryName: "Sweden",
    flag: "🇸🇪",
    url: "https://www.bokus.com/bok/9781967109081/memoirs-from-the-psych-ward/",
    formats: ["Häftad / Paperback"],
    currency: "SEK",
    notes: "Swedish online book retailer",
    featured: true,
  },
  {
    id: "adlibris",
    name: "Adlibris",
    countryCode: "SE",
    countryName: "Sweden",
    flag: "🇸🇪",
    url: "https://www.adlibris.com/se/sok?q=9781967109081",
    formats: ["Paperback"],
    currency: "SEK",
    notes: "Swedish delivery",
  },
  {
    id: "akademibokhandeln",
    name: "Akademibokhandeln",
    countryCode: "SE",
    countryName: "Sweden",
    flag: "🇸🇪",
    url: "https://www.akademibokhandeln.se/sok?sokfraga=9781967109081",
    formats: ["Paperback"],
    currency: "SEK",
    notes: "Store pickup across Skåne and nationwide",
  },

  // United States
  {
    id: "amazon-us",
    name: "Amazon US",
    countryCode: "US",
    countryName: "United States",
    flag: "🇺🇸",
    url: "https://www.amazon.com/dp/1967109087",
    formats: ["Paperback", "Kindle eBook"],
    currency: "USD",
    notes: "Official Amazon US listing",
    featured: true,
  },
  {
    id: "barnes-noble",
    name: "Barnes & Noble",
    countryCode: "US",
    countryName: "United States",
    flag: "🇺🇸",
    url: "https://www.barnesandnoble.com/s/9781967109081",
    formats: ["Paperback", "NOOK"],
    currency: "USD",
    notes: "US bookseller, nationwide",
  },
  {
    id: "bookshop-us",
    name: "Bookshop.org",
    countryCode: "US",
    countryName: "United States",
    flag: "🇺🇸",
    url: "https://bookshop.org/search?keywords=9781967109081",
    formats: ["Paperback"],
    currency: "USD",
    notes: "Supports independent local bookshops",
  },

  // United Kingdom
  {
    id: "amazon-uk",
    name: "Amazon UK",
    countryCode: "UK",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    url: "https://www.amazon.co.uk/dp/1967109087",
    formats: ["Paperback", "Kindle"],
    currency: "GBP",
    notes: "UK and Ireland delivery",
    featured: true,
  },
  {
    id: "waterstones",
    name: "Waterstones",
    countryCode: "UK",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    url: "https://www.waterstones.com/books/search/term/9781967109081",
    formats: ["Paperback"],
    currency: "GBP",
    notes: "British bookshop network",
  },
  {
    id: "blackwells",
    name: "Blackwell's",
    countryCode: "UK",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    url: "https://blackwells.co.uk/bookshop/search/?keyword=9781967109081",
    formats: ["Paperback"],
    currency: "GBP",
    notes: "Free UK shipping",
  },

  // Germany
  {
    id: "amazon-de",
    name: "Amazon Deutschland",
    countryCode: "DE",
    countryName: "Germany",
    flag: "🇩🇪",
    url: "https://www.amazon.de/dp/1967109087",
    formats: ["Paperback", "Kindle"],
    currency: "EUR",
    notes: "Delivery across Germany, Austria and Switzerland",
    featured: true,
  },
  {
    id: "thalia",
    name: "Thalia",
    countryCode: "DE",
    countryName: "Germany",
    flag: "🇩🇪",
    url: "https://www.thalia.de/suche?sq=9781967109081",
    formats: ["Taschenbuch / Paperback"],
    currency: "EUR",
    notes: "Bookstore chain in the DACH region",
  },
  {
    id: "medimops",
    name: "Medimops",
    countryCode: "DE",
    countryName: "Germany",
    flag: "🇩🇪",
    url: "https://www.medimops.de/produkte-C0/?fcIsSearch=1&searchparam=9781967109081",
    formats: ["Taschenbuch"],
    currency: "EUR",
    notes: "German stockist",
  },

  // Denmark
  {
    id: "saxo",
    name: "Saxo",
    countryCode: "DK",
    countryName: "Denmark",
    flag: "🇩🇰",
    url: "https://www.saxo.com/dk/soeg/boeger?query=9781967109081",
    formats: ["Hæftet / Paperback"],
    currency: "DKK",
    notes: "Danish online bookstore",
    featured: true,
  },
  {
    id: "bog-ide",
    name: "Bog & idé",
    countryCode: "DK",
    countryName: "Denmark",
    flag: "🇩🇰",
    url: "https://www.bog-ide.dk/soeg?q=9781967109081",
    formats: ["Paperback"],
    currency: "DKK",
    notes: "Danish store pickup and shipping",
  },

  // Norway
  {
    id: "norli",
    name: "Norli",
    countryCode: "NO",
    countryName: "Norway",
    flag: "🇳🇴",
    url: "https://www.norli.no/sok?query=9781967109081",
    formats: ["Heftet / Paperback"],
    currency: "NOK",
    notes: "Norwegian book retailer network",
  },
  {
    id: "bokkilden",
    name: "Bokkilden",
    countryCode: "NO",
    countryName: "Norway",
    flag: "🇳🇴",
    url: "https://www.bokkilden.no/Sok.do?enkel=9781967109081",
    formats: ["Paperback"],
    currency: "NOK",
    notes: "Distribution across Norway",
  },

  // Netherlands
  {
    id: "bruna",
    name: "Bruna",
    countryCode: "NL",
    countryName: "Netherlands",
    flag: "🇳🇱",
    url: "https://www.bruna.nl/zoeken?q=9781967109081",
    formats: ["Paperback"],
    currency: "EUR",
    notes: "Dutch bookstore and stationer",
    featured: true,
  },
  {
    id: "bol",
    name: "Bol.com",
    countryCode: "NL",
    countryName: "Netherlands",
    flag: "🇳🇱",
    url: "https://www.bol.com/nl/nl/s/?searchtext=9781967109081",
    formats: ["Paperback", "eBook"],
    currency: "EUR",
    notes: "Delivery across Benelux",
  },

  // International
  {
    id: "abebooks",
    name: "AbeBooks",
    countryCode: "GLOBAL",
    countryName: "Worldwide",
    flag: "🌐",
    url: "https://www.abebooks.com/servlet/SearchResults?isbn=9781967109081",
    formats: ["Paperback"],
    currency: "USD / Multi",
    notes: "Global network of independent booksellers",
  },
  {
    id: "ebay",
    name: "eBay International",
    countryCode: "GLOBAL",
    countryName: "Worldwide",
    flag: "🌐",
    url: "https://www.ebay.com/sch/i.html?_nkw=9781967109081",
    formats: ["Paperback"],
    currency: "Multi",
    notes: "International marketplace listings",
  },
];
