"use strict";
const get = id => document.getElementById(id);
const reader = get("image-preview");
const portfolio = document.querySelector(".portfolio");
const shots = [...portfolio.querySelectorAll("img")];
const price = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatPrice = cents => price.format(cents / 100);

function pager(root, length, draw) {
  let index = 0;
  const pad = n => String(n).padStart(2, "0");
  const show = next => {
    index = (next + length) % length;
    draw(index);
    root.querySelector(".counter").textContent = pad(index + 1) + " / " + pad(length);
  };
  root.querySelector(".pager").hidden = length < 2;
  root.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => show(index + Number(button.dataset.step)));
  });
  root.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(index + (event.key === "ArrowLeft" ? -1 : 1));
  });
  let start;
  root.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  root.addEventListener("touchend", event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(index + (dx < 0 ? 1 : -1));
    start = null;
  });
  return show;
}

pager(portfolio, shots.length, index => {
  shots.forEach((shot, i) => { shot.hidden = i !== index; });
  portfolio.querySelector(".photo-credit strong").textContent = shots[index].dataset.title;
  portfolio.querySelector(".photo-credit span").textContent = shots[index].dataset.detail;
})(0);

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    const dialog = get(button.dataset.close);
    if (!dialog.querySelector("form button[type=submit]:disabled")) dialog.close();
  });
});

function setReader(book) {
  const pages = [{ src: book.cover, alt: book.coverAlt }, ...(book.samples || [])];
  const cover = get("book-image");
  const sample = get("sample-image");
  cover.src = book.cover;
  cover.alt = book.coverAlt;
  sample.hidden = pages.length === 1;
  if (!sample.hidden) sample.src = pages[1].src;
  get("reader-title").textContent = book.title;
  get("read-book").querySelector("span").textContent = sample.hidden ? "Ampliar capa" : "Folhear livro";
  const showPage = pager(reader, pages.length, index => {
    const page = pages[index];
    get("page-image").src = page.src;
    get("page-image").alt = page.alt;
    get("page-label").textContent = index ? "Miolo · " + index : "Capa";
  });
  const open = () => {
    showPage(0);
    reader.showModal();
  };
  get("read-book").addEventListener("click", open);
  get("book-stage").addEventListener("click", open);
  reader.addEventListener("click", event => {
    if (event.target !== reader) return;
    const box = reader.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) reader.close();
  });
}

function catalogCard(item, selected) {
  const link = document.createElement("a");
  const image = document.createElement("img");
  const title = document.createElement("h3");
  const info = document.createElement("p");
  const arrow = document.createElement("span");
  link.className = "catalog-card";
  link.href = item === selected ? "#livros" : "?livro=" + encodeURIComponent(item.id) + "#livros";
  image.src = item.cover;
  image.alt = "";
  image.loading = "lazy";
  title.textContent = item.title;
  info.textContent = [item.author, item.publishedOn?.slice(0, 4),
    item.priceCents && formatPrice(item.priceCents)].filter(Boolean).join(" · ");
  arrow.textContent = "↗";
  arrow.setAttribute("aria-hidden", "true");
  link.append(image, title, info, arrow);
  return link;
}

function renderCatalog(books) {
  const id = new URLSearchParams(location.search).get("livro");
  const featured = books.find(item => item.featured) || books[0];
  const book = books.find(item => item.id === id) || featured;
  if (!book) throw new Error("Catálogo indisponível.");
  if (id) document.title = book.title + " — Gsouza Editora";
  if (book !== books[0]) {
    const latest = "?livro=" + encodeURIComponent(books[0].id) + "#livros";
    document.querySelectorAll('nav a[href="#livros"], .intro-link').forEach(link => { link.href = latest; });
  }
  get("book-category").textContent = book === books[0] ? "Lançamento" : book === featured ? "Em destaque" : "Do catálogo";
  get("book-title").textContent = book.title;
  get("book-author").textContent = book.author;
  get("book-description").textContent = book.description;
  get("book-format").textContent = book.format || "Publicação independente";
  get("contact-book").href = "mailto:editoragsouza@gmail.com?subject=" + encodeURIComponent("Disponibilidade de " + book.title);
  get("catalog-grid").replaceChildren(...books.map(item => catalogCard(item, book)));
  setReader(book);
  return book;
}

renderCatalog([{"id":"solitude","title":"Solitude","author":"Flávio G. Souza","format":"Fotolivro independente","description":"Nas ruas de São Paulo, uma silhueta atravessa a luz e uma sombra recorta a calçada. Em preto e branco, Flávio G. Souza fotografa os intervalos de silêncio da cidade.","cover":"./images/solitude.jpg","coverAlt":"Capa de Solitude com o título em branco entre grandes letras recortadas sobre fundo escuro","samples":[{"src":"./images/miolo-contatos.webp","alt":"Folha de contatos com fotografias das ruas de São Paulo em preto e branco"},{"src":"./images/miolo-foto.webp","alt":"Luz e sombras em diagonal em uma página de Solitude"}]}]);
const byId = id => document.getElementById(id);
// Os preços e prazos servem apenas para visualizar a proposta.
const exampleBookPrice = 9000;
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const amount = cents => currency.format(cents / 100);
const cep = byId("cep");
const feedback = byId("shipping-feedback");
const results = byId("shipping-results");
const total = byId("purchase-total");
const hint = feedback.textContent;
const example = byId("book-price");
example.textContent = amount(exampleBookPrice) + " (exemplo)";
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
