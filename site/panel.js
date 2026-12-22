const $ = (id) => document.getElementById(id);
const form = $('draft');
const fields = form.elements;
const decimal = /^[0-9]{1,7}(?:\.[0-9]{1,2})?$/;
// Disallow control/format characters and Minecraft legacy formatting.
const unsafeText = /[\p{C}§\p{Zl}\p{Zp}]/u;
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function showPreview() {
  const zero = fields.tax.value !== '' && Number(fields.tax.value) === 0;
  $('zero-warning').hidden = !zero;
  if (!zero) fields.zero.checked = false;
  const rate = fields.rate.value;
  const tax = fields.tax.value;
  const valid = decimal.test(rate) && decimal.test(tax) && fields.rate.validity.valid && fields.tax.validity.valid;
  const baseCents = Math.round(Number(rate) * 100) * 100;
  const feeCents = Math.round(baseCents * Number(tax) / 100);
  $('buy').textContent = valid ? money.format((baseCents + feeCents) / 100) : '—';
  $('sell').textContent = valid ? money.format(baseCents / 100) : '—';
  $('fee').textContent = valid ? money.format(feeCents / 100) : '—';
}

function encode(values) {
  const bytes = new TextEncoder().encode(values.join('\n'));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function generate() {
  const names = [fields.city.value.trim(), fields.currency.value.trim(), fields.symbol.value.trim()];
  const rate = fields.rate.value;
  const tax = fields.tax.value;
  if (names.some((value) => !value || unsafeText.test(value)) || !decimal.test(rate) || !decimal.test(tax)) {
    return 'Revise os nomes e use até duas casas decimais.';
  }
  if (Number(tax) === 0 && !fields.zero.checked) return 'Confirme a escolha de imposto zero.';
  const payload = encode([...names, fields.position.value, rate, tax, Number(tax) === 0 ? '1' : '0']);
  if (payload.length > 200) return 'Encurte o nome do reino ou da moeda para caber no chat do Minecraft.';
  $('command').value = `/rb criar ${payload}`;
  $('result').hidden = false;
  return '';
}

showPreview();
form.addEventListener('input', () => {
  $('result').hidden = true;
  $('copy-status').textContent = '';
  $('status').textContent = '';
  showPreview();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  $('status').textContent = generate();
});
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('command').value);
    $('copy-status').textContent = 'Comando copiado.';
  } catch {
    $('command').focus();
    $('command').select();
    $('copy-status').textContent = 'Comando selecionado. Use Ctrl+C ou ⌘C para copiar.';
  }
});
