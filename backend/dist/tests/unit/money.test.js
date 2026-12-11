import { describe, expect, it } from 'vitest';
import { toCents } from '../../src/shared/money.js';
describe('toCents', () => {
    it('converts a decimal currency amount to integer cents', () => {
        expect(toCents(12.5)).toBe(1250);
    });
    it('avoids floating point rounding errors', () => {
        expect(toCents(19.99)).toBe(1999);
    });
    it('accepts free events', () => {
        expect(toCents(0)).toBe(0);
    });
    it('rejects negative and non-finite prices', () => {
        expect(() => toCents(-2)).toThrow();
        expect(() => toCents(Number.NaN)).toThrow();
    });
});
//# sourceMappingURL=money.test.js.map