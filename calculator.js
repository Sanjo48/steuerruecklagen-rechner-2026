/* Income tax: § 32a(1), (5) EStG, 2026. Solidarity surcharge: §§ 3, 4 SolzG 1995. */
(function (root) {
  'use strict';
  const maxEuro = 10000000;
  function parseEuro(text, optional = false) {
    const raw = String(text).trim();
    if (!raw && optional) return 0;
    if (/^[0-9]{1,8}$/.test(raw) && Number(raw) <= maxEuro) return Number(raw);
    throw new RangeError('Gib ganze Euro von 0 bis 10.000.000 ein, ohne Punkte, Kommas oder Vorzeichen.');
  }
  function checkWhole(value, min, max, label) {
    if (!Number.isSafeInteger(value) || value < min || value > max) throw new RangeError(label);
    return value;
  }
  function tariff(zve) {
    const x = BigInt(checkWhole(zve, 0, maxEuro, 'Zu versteuerndes Einkommen liegt außerhalb des Bereichs.'));
    if (x <= 12348n) return 0;
    if (x <= 17799n) {
      const y = x - 12348n;
      return Number((91451n * y * y + 1400000000n * y) / 10000000000n);
    }
    if (x <= 69878n) {
      const z = x - 17799n;
      return Number((17310n * z * z + 2397000000n * z + 10348700000000n) / 10000000000n);
    }
    return Number(x <= 277825n ? (42n * x - 1113563n) / 100n : (45n * x - 1947038n) / 100n);
  }
  function tax(zve, splitting, churchRate) {
    checkWhole(zve, 0, maxEuro, 'Zu versteuerndes Einkommen liegt außerhalb des Bereichs.');
    if (![0, 8, 9].includes(churchRate)) throw new RangeError('Ungültiger Kirchensteuersatz.');
    const incomeTax = splitting ? 2 * tariff(Math.floor(zve / 2)) : tariff(zve);
    const excess = Math.max(0, incomeTax - (splitting ? 40700 : 20350));
    const solidarity = Math.floor(Math.min(55 * incomeTax, 119 * excess) / 10);
    const church = incomeTax * churchRate;
    return { incomeTax, solidarity, church, total: incomeTax * 100 + solidarity + church };
  }
  function plan({zve, income, costs, estimate, splitting, churchRate, buffer, saved, months, swing}) {
    checkWhole(buffer, 0, 50, 'Puffer: 0 bis 50 %.');
    checkWhole(saved, 0, maxEuro, 'Ungültiger Betrag für Vorauszahlungen oder Rücklagen.');
    checkWhole(months, 1, 12, 'Es müssen 1 bis 12 Monate sein.');
    checkWhole(swing, 5, 35, 'Schwankung: 5 bis 35 %.');
    if (estimate) {
      checkWhole(income, 0, maxEuro, 'Ungültige Einnahmen.');
      checkWhole(costs, 0, maxEuro, 'Ungültige Kosten.');
    }
    const base = estimate ? Math.max(0, income - costs) : zve;
    const split = !estimate && splitting;
    const result = tax(base, split, churchRate);
    const target = Math.ceil(result.total * (100 + buffer) / 100);
    const remaining = Math.max(0, target - saved * 100);
    const scenarios = [100 - swing, 100, 100 + swing].map(factor => {
      const scenarioZve = Math.floor(base * factor / 100);
      return { zve: scenarioZve, tax: scenarioZve <= maxEuro ? tax(scenarioZve, split, churchRate).total : null };
    });
    return {...result, base, target, remaining, monthly: Math.ceil(remaining / months), scenarios};
  }
  const api = Object.freeze({parseEuro, tariff, tax, plan});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Reserve2026 = api;
})(globalThis);
