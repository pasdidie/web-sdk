import { stateI18n } from 'state-shared';

import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
import { stateBet } from 'state-shared';

// Engine docs, RGS > "Supported currencies" (2026-11-27): symbol, decimals and
// placement for every currency the RGS can return. Letter-code symbols, kr,
// zl, the dong sign, GC and SC go AFTER the amount ("10.000000 BTC",
// "10.00 SC"); the others before, with no space ("$10.00", "Rp10").
// Unknown codes fall back to "10.00 CODE". Never feed the code to
// Intl.NumberFormat: it throws on anything that is not 3 letters (USDT, XGC).
type CurrencyMeta = { symbol: string; decimals: number; after?: boolean };
const A = true;
const CURRENCY_META: Record<string, CurrencyMeta> = {
	USD: { symbol: '$', decimals: 2 }, CAD: { symbol: 'CA$', decimals: 2 }, JPY: { symbol: '¥', decimals: 0 },
	EUR: { symbol: '€', decimals: 2 }, RUB: { symbol: '₽', decimals: 2 }, CNY: { symbol: 'CN¥', decimals: 2 },
	PHP: { symbol: '₱', decimals: 2 }, INR: { symbol: '₹', decimals: 2 }, IDR: { symbol: 'Rp', decimals: 0 },
	KRW: { symbol: '₩', decimals: 0 }, BRL: { symbol: 'R$', decimals: 2 }, MXN: { symbol: 'MX$', decimals: 2 },
	DKK: { symbol: 'kr', decimals: 2, after: A }, PLN: { symbol: 'zł', decimals: 2, after: A },
	VND: { symbol: '₫', decimals: 0, after: A }, TRY: { symbol: '₺', decimals: 2 },
	CLP: { symbol: 'CLP', decimals: 0, after: A }, ARS: { symbol: 'ARS', decimals: 2, after: A },
	PEN: { symbol: 'S/', decimals: 2 }, NGN: { symbol: '₦', decimals: 2 }, SAR: { symbol: 'SAR', decimals: 2, after: A },
	ILS: { symbol: '₪', decimals: 2 }, AED: { symbol: 'AED', decimals: 2, after: A }, TWD: { symbol: 'NT$', decimals: 2 },
	NOK: { symbol: 'kr', decimals: 2, after: A }, KWD: { symbol: 'KD', decimals: 3 }, JOD: { symbol: 'JD', decimals: 3 },
	CRC: { symbol: '₡', decimals: 2 }, TND: { symbol: 'TND', decimals: 3, after: A }, SGD: { symbol: 'SG$', decimals: 2 },
	MYR: { symbol: 'RM', decimals: 2 }, OMR: { symbol: 'OMR', decimals: 3, after: A }, QAR: { symbol: 'QAR', decimals: 2, after: A },
	BHD: { symbol: 'BD', decimals: 3 }, PKR: { symbol: '₨', decimals: 2 }, EGP: { symbol: 'EGP', decimals: 2, after: A },
	NZD: { symbol: 'NZ$', decimals: 2 }, BOB: { symbol: 'Bs', decimals: 2 }, GHS: { symbol: 'GH₵', decimals: 2 },
	KES: { symbol: 'KSh', decimals: 2 }, MAD: { symbol: 'MAD', decimals: 2, after: A }, BAM: { symbol: 'KM', decimals: 2 },
	ISK: { symbol: 'kr', decimals: 0, after: A }, TZS: { symbol: 'TSh', decimals: 2 }, UGX: { symbol: 'USh', decimals: 0 },
	XOF: { symbol: 'CFA', decimals: 0, after: A }, AUD: { symbol: 'A$', decimals: 2 }, BWP: { symbol: 'P', decimals: 2 },
	GEL: { symbol: '₾', decimals: 2 }, HNL: { symbol: 'L', decimals: 2 }, JMD: { symbol: 'J$', decimals: 2 },
	KGS: { symbol: 'KGS', decimals: 2, after: A }, MZN: { symbol: 'MZN', decimals: 2, after: A }, PGK: { symbol: 'K', decimals: 2 },
	TMT: { symbol: 'TMT', decimals: 2, after: A }, TTD: { symbol: 'TT$', decimals: 2 }, UAH: { symbol: '₴', decimals: 2 },
	XCD: { symbol: 'EC$', decimals: 2 },
	APE: { symbol: 'APE', decimals: 4, after: A }, BCH: { symbol: 'BCH', decimals: 6, after: A },
	BNB: { symbol: 'BNB', decimals: 6, after: A }, BTC: { symbol: 'BTC', decimals: 6, after: A },
	BUSD: { symbol: 'BUSD', decimals: 2, after: A }, CRO: { symbol: 'CRO', decimals: 4, after: A },
	DAI: { symbol: 'DAI', decimals: 2, after: A }, DOGE: { symbol: 'DOGE', decimals: 4, after: A },
	EOS: { symbol: 'EOS', decimals: 4, after: A }, ETH: { symbol: 'ETH', decimals: 6, after: A },
	LINK: { symbol: 'LINK', decimals: 4, after: A }, LTC: { symbol: 'LTC', decimals: 6, after: A },
	POL: { symbol: 'POL', decimals: 4, after: A }, SAND: { symbol: 'SAND', decimals: 4, after: A },
	SHIB: { symbol: 'SHIB', decimals: 0, after: A }, SOL: { symbol: 'SOL', decimals: 6, after: A },
	TRUMP: { symbol: 'TRUMP', decimals: 4, after: A }, TRX: { symbol: 'TRX', decimals: 4, after: A },
	UNI: { symbol: 'UNI', decimals: 4, after: A }, USDC: { symbol: 'USDC', decimals: 2, after: A },
	USDT: { symbol: 'USDT', decimals: 2, after: A }, XRP: { symbol: 'XRP', decimals: 4, after: A },
	XGC: { symbol: 'GC', decimals: 2, after: A }, XSC: { symbol: 'SC', decimals: 2, after: A },
	XEC: { symbol: 'SC', decimals: 2, after: A }, XRC: { symbol: 'SC', decimals: 2, after: A },
	WRW: { symbol: 'SC', decimals: 2, after: A },
};

export const currencyMeta = (code: string): CurrencyMeta =>
	CURRENCY_META[code?.toUpperCase?.() ?? ''] ?? { symbol: code || '', decimals: 2, after: A };

// Engine guideline [273]: a payout under the currency's normal smallest unit
// (e.g. 0.001 on a currency that normally shows 2 decimals) must still show
// as a real nonzero number, not round away to "0.00" or round up to "0.01".
// Extends the decimal count just enough to show it, capped so it never gets
// absurd; leaves ordinary amounts (>= the normal unit) at the normal count.
const decimalsNeededToShow = (value: number, normalDecimals: number): number => {
	if (value === 0) return normalDecimals;
	const smallestNormalUnit = 10 ** -normalDecimals;
	if (Math.abs(value) >= smallestNormalUnit) return normalDecimals;
	return Math.min(6, Math.ceil(-Math.log10(Math.abs(value))) + 1);
};

// bookEventAmount: is the amount or win numbers in the events of books, e.g. the amount in setTotalWin bookEvent
// {
// 	"index": 3,
// 	"type": "setTotalWin",
// 	"amount": 100
// },
// if betting on $1,   100 bookEventAmount equals to $1.    betAmountMultiplier is (100 / BOOK_AMOUNT_MULTIPLIER =) 1
// if betting on $1,    50 bookEventAmount equals to $0.5.  betAmountMultiplier is ( 50 / BOOK_AMOUNT_MULTIPLIER =) 0.5
// if betting on $0.5, 100 bookEventAmount equals to $0.5.  betAmountMultiplier is (100 / BOOK_AMOUNT_MULTIPLIER =) 1
// if betting on $0.5,  50 bookEventAmount equals to $0.25. betAmountMultiplier is ( 50 / BOOK_AMOUNT_MULTIPLIER =) 0.5

export const bookEventAmountToBetAmountMultiplier = (bookEventAmount: number) =>
	bookEventAmount / BOOK_AMOUNT_MULTIPLIER;

export const bookEventAmountToNormalisedAmount = (bookEventAmount: number) => {
	const betAmountMultiplier = bookEventAmountToBetAmountMultiplier(bookEventAmount);
	return stateBet.wageredBetAmount * betAmountMultiplier;
};

export const numberToFloat = (value: number) => Number.parseFloat(`${value}`);

export const numberToCurrencyString = (value: number) => {
	const meta = currencyMeta(stateBet.currency);
	const v = numberToFloat(value) || 0;
	// sub-unit wins (guideline [273]) get just enough extra decimals, max 6
	const decimals = Math.max(meta.decimals, decimalsNeededToShow(v, meta.decimals));
	const sign = v < 0 ? '-' : '';
	const digits = stateI18n.i18n.number(Math.abs(v), {
		minimumFractionDigits: meta.decimals,
		maximumFractionDigits: decimals,
		numberingSystem: 'latn',
	} as Intl.NumberFormatOptions);
	if (!meta.symbol) return `${sign}${digits}`;
	return meta.after ? `${sign}${digits} ${meta.symbol}` : `${sign}${meta.symbol}${digits}`;
};

export const bookEventAmountToCurrencyString = (bookEventAmount: number) => {
	const normalisedAmount = bookEventAmountToNormalisedAmount(bookEventAmount);
	return numberToCurrencyString(normalisedAmount);
};
