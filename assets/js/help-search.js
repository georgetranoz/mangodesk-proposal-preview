// /help search (OF-43). Filters the help tiles by a case-insensitive substring. No network, no storage.
// With no JavaScript the GET form still submits to /help and the full list shows.
(function () {
  var input = document.getElementById("help-q");
  var results = document.getElementById("help-results");
  var items = document.querySelectorAll("[data-help-item]");
  if (!input || !results || !items.length) return;

  function render() {
    var query = input.value.trim().toLowerCase();
    for (var i = 0; i < items.length; i++) {
      var text = items[i].textContent.toLowerCase();
      items[i].hidden = query !== "" && text.indexOf(query) === -1;
    }
    results.textContent = query === ""
      ? ""
      : (document.querySelectorAll("[data-help-item]:not([hidden])").length + " matching help topic(s)");
  }

  input.addEventListener("input", render);
  input.form && input.form.addEventListener("submit", function (event) {
    event.preventDefault();
    render();
  });
})();
