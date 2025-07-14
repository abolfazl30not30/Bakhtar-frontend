/* ---------- helpers/validators.ts ---------- */
export const isValidIranNationalId = (value: string): boolean => {
    if (!/^\d{10}$/.test(value)) return false;
    const check = +value[9];
    const sum =
        [...value]
            .slice(0, 9)
            .reduce((s, d, i) => s + +d * (10 - i), 0) % 11;
    return (sum < 2 && check === sum) || (sum >= 2 && check === 11 - sum);
};

export const isValidIranCard = (card: string) => {
    if (!/^\d{16}$/.test(card)) return false;

    const digits = card.split("").map(Number);
    const sum = digits
        .map((d, i) => {
            let n = d * ((i % 2 === 0) ? 2 : 1);
            if (n > 9) n -= 9;
            return n;
        })
        .reduce((a, b) => a + b, 0);

    return sum % 10 === 0;
};

export const E164_REGEX = /^\+?[0-9]\d{7,14}$/;
