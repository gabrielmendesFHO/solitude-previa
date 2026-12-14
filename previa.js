const byId = id => document.getElementById(id);
const image = byId("book-image");
const gallery = byId("gallery-controls");
const samples = Array.from(document.querySelectorAll("[data-preview]"));
const photos = [
  { src: image.src, alt: image.alt, caption: byId("book-caption").textContent },
  ...samples.map((button, index) => ({
    src: button.dataset.preview,
    alt: button.dataset.previewAlt,
    caption: index === 0 ? "Página de contatos de Solitude" : "Fotografia do miolo de Solitude"
  }))
];

gallery.hidden = false;
gallery.addEventListener("click", event => {
  const target = event.target.closest("button[data-view]");
  if (!target) return;
  const photo = photos[Number(target.dataset.view)];
  image.src = photo.src;
  image.alt = photo.alt;
  byId("book-caption").textContent = photo.caption;
  for (const button of gallery.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === target));
  }
});

for (const button of samples) {
  button.addEventListener("click", () => {
    const viewer = byId("image-preview");
    const large = viewer.querySelector("img");
    large.src = button.dataset.preview;
    large.alt = button.dataset.previewAlt;
    viewer.showModal();
  });
}
for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => byId(button.dataset.close).close());
}

// Os preços e prazos servem apenas para visualizar a proposta.
const exampleBookPrice = 9000;
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const amount = cents => currency.format(cents / 100);
const cep = byId("cep");
const feedback = byId("shipping-feedback");
const results = byId("shipping-results");
const total = byId("purchase-total");
const hint = feedback.textContent;
const price = byId("book-price");
const originalPrice = price.textContent;
let selected;

function selectOption(option) {
  selected = option;
  total.querySelector("strong").textContent = amount(exampleBookPrice + option.cents);
}

function deliveryOption(option, index) {
  const row = document.createElement("label");
  row.className = "shipping-choice";
  const radio = document.createElement("input");
  radio.type = "radio";
  radio.name = "frete";
  radio.checked = index === 0;
  radio.addEventListener("change", () => selectOption(option));
  const name = document.createElement("span");
  const days = document.createElement("small");
  days.textContent = option.days + " dias úteis";
  name.append(option.name, days);
  const value = document.createElement("strong");
  value.textContent = amount(option.cents);
  row.append(radio, name, value);
  return row;
}

function simulate() {
  if (!/^\d{5}-\d{3}$/.test(cep.value)) {
    feedback.classList.add("error");
    feedback.textContent = "Informe os 8 dígitos do CEP para simular a entrega.";
    cep.focus();
    return;
  }
  const firstDigit = Number(cep.value[0]);
  const options = [
    { name: "Entrega padrão", days: 4 + firstDigit, cents: 1600 + firstDigit * 100 },
    { name: "Entrega expressa", days: 2 + Math.floor(firstDigit / 2), cents: 2600 + firstDigit * 150 }
  ];
  feedback.classList.remove("error");
  feedback.textContent = "Valores e prazos ilustrativos para esta prévia.";
  price.textContent = amount(exampleBookPrice) + " (exemplo)";
  byId("shipping-options").replaceChildren(...options.map(deliveryOption));
  selectOption(options[0]);
  results.hidden = false;
  total.hidden = false;
}

cep.addEventListener("input", () => {
  const digits = cep.value.replace(/\D/g, "").slice(0, 8);
  cep.value = digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
  selected = undefined;
  results.hidden = true;
  total.hidden = true;
  price.textContent = originalPrice;
  feedback.classList.remove("error");
  feedback.textContent = hint;
  if (digits.length === 8) simulate();
});

byId("shipping-form").addEventListener("submit", event => {
  event.preventDefault();
  simulate();
});
byId("open-checkout").addEventListener("click", () => {
  if (!selected) simulate();
  if (!selected) return;
  byId("preview-destination").textContent = "CEP " + cep.value + " · " + selected.days + " dias úteis";
  byId("preview-book").textContent = amount(exampleBookPrice);
  byId("preview-service").textContent = selected.name;
  byId("preview-freight").textContent = amount(selected.cents);
  byId("preview-total").textContent = amount(exampleBookPrice + selected.cents);
  byId("checkout").showModal();
});
