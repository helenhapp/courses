// ❄ Підміна фруктових іконок на різдвяні. Підключати з defer, після style/winter.css.
(() => {
  "use strict";

  // стара іконка -> нова (файли лежать у media/icons/winter/)
  const MAP = {
    "carambola.svg": "star.svg",
    "strawberry.svg": "gingerbread.svg",
    "watermelon.svg": "wreath.svg",
    "orange.svg": "gift.svg",
    "lemon.svg": "candy-cane.svg",
    "apple.svg": "ornament.svg",
  };

  // Підпис у футері. Заповни, коли дізнаєшся автора набору, наприклад:
  // { name: "Автор", url: "https://..." }
  const CREDIT = null;

  const swap = (el, attr) => {
    const value = el.getAttribute(attr);
    const m = value && value.match(/^(.*\/media\/icons\/)([^/?#]+\.svg)(.*)$/);
    if (m && MAP[m[2]]) {
      el.setAttribute(attr, m[1] + "winter/" + MAP[m[2]] + m[3]);
    }
  };

  document
    .querySelectorAll('img[src*="/media/icons/"]')
    .forEach((img) => swap(img, "src"));
  document
    .querySelectorAll('link[rel="icon"]')
    .forEach((link) => swap(link, "href"));

  if (CREDIT) {
    const span = document.querySelector(".footer-credits > span");
    if (span) {
      span.innerHTML = `Christmas icons by <a href="${CREDIT.url}" target="_blank" rel="noopener noreferrer">${CREDIT.name}</a>`;
    }
  }
})();
