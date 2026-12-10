(() => {
  const search = document.querySelector("#search");
  const category = document.querySelector("#category");
  const type = document.querySelector("#type");
  const featured = document.querySelector("#featured");
  const sections = [...document.querySelectorAll(".category")];
  const total = document.querySelectorAll(".resource").length;
  const normalize = (value) => value.toLocaleLowerCase().trim();

  function filter() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const section of sections) {
      let sectionCount = 0;
      for (const resource of section.querySelectorAll(".resource")) {
        const text = normalize(`${section.querySelector("h2").textContent} ${resource.textContent}`);
        const matches = (!category.value || section.id === category.value)
          && (!type.value || resource.dataset.type === type.value)
          && (!featured.checked || resource.dataset.featured === "true")
          && terms.every((term) => text.includes(term));
        resource.hidden = !matches;
        if (matches) sectionCount++;
      }
      section.hidden = sectionCount === 0;
      count += sectionCount;
    }
    document.querySelector("#result-count").textContent = `${count} of ${total} resources`;
    document.querySelector("#empty").hidden = count > 0;
  }

  search.addEventListener("input", filter);
  for (const control of [category, type, featured]) control.addEventListener("change", filter);
  document.querySelector("#reset").addEventListener("click", () => {
    search.value = category.value = type.value = "";
    featured.checked = false;
    filter();
    search.focus();
  });
  document.querySelectorAll("nav a, .context-layer").forEach((link) => {
    link.addEventListener("click", () => {
      search.value = type.value = "";
      featured.checked = false;
      category.value = link.hash.slice(1);
      filter();
    });
  });
  document.querySelector(".controls").hidden = false;
  filter();
})();
