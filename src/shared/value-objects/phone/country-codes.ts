interface CountryCode {
    code: string;
    name: string;
    minLength: number;
    maxLength: number;
}

export const COUNTRY_CODES: CountryCode[] = [
    {
        code: "+57",
        name: "Colombia",
        minLength: 10,
        maxLength: 10,
    },
];
export const SUPPORTED_COUNTRY_CODES = COUNTRY_CODES.map((c) => c.code);
