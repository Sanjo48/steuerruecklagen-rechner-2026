'use strict';
const $ = id => document.getElementById(id);
const {parseEuro, plan} = window.Reserve2026;
const euro = new Intl.NumberFormat('de-DE', {style: 'currency', currency: 'EUR'});
const whole = new Intl.NumberFormat('de-DE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0});
function rows(target, data) {
  target.replaceChildren(...data.flatMap(([name, value]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = name;
    dd.textContent = value;
    return [dt, dd];
  }));
}
function update() {
  const estimate = $('mode').value === 'estimate';
  $('direct').hidden = estimate;
  $('estimate').hidden = !estimate;
  $('joint-hint').hidden = $('split').value !== 'joint';
  $('buffer-out').value = `${$('buffer').value} %`;
  $('swing-out').value = `± ${$('swing').value} %`;
}
function clearErrors() {
  for (const el of $('form').querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  for (const el of $('form').querySelectorAll('.error')) { el.hidden = true; el.textContent = ''; }
}
function clearResult(message) {
  $('result').hidden = true;
  $('placeholder').hidden = false;
  $('placeholder').textContent = message;
  for (const id of ['breakdown', 'scenarios', 'monthly', 'duration', 'basis']) $(id).replaceChildren();
}
const defaultMessage = 'Nach der Berechnung siehst du hier die Steuer und deine monatliche Rücklage.';
for (let n = 1; n <= 12; n++) {
  const option = new Option(`${n} ${n === 1 ? 'Monat' : 'Monate'}`, n, n === 12, n === 12);
  $('months').add(option);
}
$('form').addEventListener('input', () => {
  if (!$('result').hidden) clearResult('Angaben geändert. Berechne deine Rücklage neu.');
  $('notice').textContent = '';
  update();
});
$('form').addEventListener('reset', () => {
  setTimeout(() => { clearErrors(); update(); clearResult(defaultMessage); $('notice').textContent = 'Eingaben gelöscht.'; }, 0);
});
$('form').addEventListener('submit', event => {
  event.preventDefault();
  clearErrors();
  const estimate = $('mode').value === 'estimate';
  const fields = estimate ? ['income', 'costs', 'saved'] : ['zve', 'saved'];
  const amounts = {};
  let invalid = null;
  for (const id of fields) {
    try { amounts[id] = parseEuro($(id).value, id === 'saved'); }
    catch (err) {
      invalid ||= $(id);
      $(id).setAttribute('aria-invalid', 'true');
      $(`err-${id}`).textContent = err.message;
      $(`err-${id}`).hidden = false;
    }
  }
  if (invalid) {
    clearResult('Bitte korrigiere die markierten Eingaben.');
    $('notice').textContent = 'Mindestens eine Eingabe ist ungültig.';
    invalid.focus();
    return;
  }
  const months = Number($('months').value);
  const swing = Number($('swing').value);
  const result = plan({...amounts, estimate, splitting: $('split').value === 'joint', churchRate: Number($('church').value), buffer: Number($('buffer').value), months, swing});
  const money = c => euro.format(c / 100);
  $('basis').textContent = `${estimate ? 'Geschätzter Gewinn' : 'Zu versteuerndes Einkommen'}: ${whole.format(result.base)}`;
  $('monthly').textContent = money(result.monthly);
  $('duration').textContent = `Für ${months} ${months === 1 ? 'Monat' : 'Monate'}`;
  rows($('breakdown'), [
    ['Einkommensteuer', whole.format(result.incomeTax)],
    ['Solidaritätszuschlag', money(result.solidarity)],
    ['Kirchensteuer (Schätzung)', money(result.church)],
    ['Geschätzte Steuer im Jahr', money(result.total)],
    ['Rücklagenziel inkl. Puffer', money(result.target)],
    ['Noch zurückzulegen', money(result.remaining)]
  ]);
  const labels = [`Schwächer (−${swing} %)`, 'Dein Plan', `Stärker (+${swing} %)`];
  rows($('scenarios'), result.scenarios.map(({zve, tax}, i) => [`${labels[i]} · ${whole.format(zve)} Basis`, tax === null ? 'Außerhalb des Bereichs' : money(tax)]));
  $('placeholder').hidden = true;
  $('result').hidden = false;
  $('notice').textContent = 'Rücklage berechnet.';
  $('result-title').focus();
});
$('print').addEventListener('click', () => window.print());
update();
