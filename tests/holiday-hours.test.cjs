const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const context = vm.createContext({ document: { addEventListener() {} } });
vm.runInContext(readFileSync(path.join(root, "assets/js/script.js"), "utf8"), context);

function holiday(location, instant) {
  return vm.runInContext(
    `JSON.stringify(getHolidayHours(${JSON.stringify(location)}, new Date(${JSON.stringify(instant)})))`,
    context,
  );
}

test("holiday hours follow Eastern midnight, rather than UTC or the visitor's date", () => {
  for (const location of ["sevierville", "ooltewah"]) {
    assert.equal(holiday(location, "2026-12-24T04:59:59Z"), "null");
    assert.match(holiday(location, "2026-12-24T05:00:00Z"), /Christmas Eve/);
    assert.match(holiday(location, "2026-12-25T04:59:59Z"), /Christmas Eve/);
    assert.match(holiday(location, "2026-12-25T05:00:00Z"), /"closed":true/);
    assert.match(holiday(location, "2026-12-26T04:59:59Z"), /Christmas Day/);
    assert.equal(holiday(location, "2026-12-26T05:00:00Z"), "null");
    assert.match(holiday(location, "2026-12-31T05:00:00Z"), /New Year's Eve/);
    assert.match(holiday(location, "2027-01-01T04:59:59Z"), /New Year's Eve/);
    assert.equal(holiday(location, "2027-01-01T05:00:00Z"), "null");
  }
});

test("ordinary winter days and future holiday seasons have no exception", () => {
  for (const instant of ["2026-12-14T15:00:00Z", "2026-12-27T15:00:00Z",
    "2027-01-01T15:00:00Z", "2027-12-24T15:00:00Z", "2027-12-25T15:00:00Z",
    "2027-12-31T15:00:00Z"]) {
    assert.equal(holiday("sevierville", instant), "null");
    assert.equal(holiday("ooltewah", instant), "null");
  }
});

test("Chattanooga never receives holiday operating hours", () => {
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-31"]) {
    assert.equal(holiday("chattanooga", `${date}T15:00:00Z`), "null");
  }
  const html = readFileSync(path.join(root, "locations/chattanooga/index.html"), "utf8");
  assert.doesNotMatch(html, /specialOpeningHoursSpecification|data-holiday-banner/);
});

test("business structured data publishes the same date-specific hours", () => {
  for (const page of ["index.html", "locations/sevierville/index.html", "locations/ooltewah/index.html"]) {
    const html = readFileSync(path.join(root, page), "utf8");
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((match) => JSON.parse(match[1]));
    const business = schemas.flatMap((schema) => schema["@graph"] || [schema])
      .find((entity) => entity.specialOpeningHoursSpecification);
    assert.ok(business, page);
    assert.deepEqual(business.openingHoursSpecification[0].opens, "08:00");
    assert.deepEqual(business.openingHoursSpecification[0].closes, "19:00");
    const exceptions = business.specialOpeningHoursSpecification;
    assert.equal(exceptions.length, 3);
    for (const spec of exceptions) {
      assert.equal(spec.validFrom, spec.validThrough);
      const liveHoliday = JSON.parse(holiday("sevierville", `${spec.validFrom}T15:00:00Z`));
      assert.ok(liveHoliday, spec.validFrom);
      assert.equal(spec.opens, liveHoliday.closed ? "00:00" : "08:00");
      assert.equal(spec.closes, liveHoliday.closed ? "00:00" : "17:00");
    }
  }
});

test("banner links lead to holiday sections with all three dated exceptions", () => {
  const home = readFileSync(path.join(root, "index.html"), "utf8");
  for (const location of ["sevierville", "ooltewah"]) {
    assert.ok(home.includes(`href="/locations/${location}/#holiday-hours"`));
    const html = readFileSync(path.join(root, `locations/${location}/index.html`), "utf8");
    assert.match(html, /id="holiday-hours"/);
    for (const date of ["2026-12-24", "2026-12-25", "2026-12-31"]) {
      assert.ok(html.includes(`datetime="${date}"`));
    }
  }
});
