<div id="top"></div>

<!-- PROJECT LOGO -->
<br />
<div align="center">
    <img src="assets/images/smoky-express-logo.png" alt="Logo" width="90" height="90">
  </a>

<h2 align="center">Smoky Express Car Wash</h2>

  <p align="center">
    Business website for Customers.
    <br />
  </p>
  <p align="center">
    Built by Suwanshree Acharya
    <br />
  </p>
  <a align="center" href="https://github.com/suwanshree">Github Profile</a>
  </p>
</div>

### Winter operating hours (2026–2027)

All open Smoky Express locations operate daily from 8 AM to 7 PM through the
winter. Keep these hours in effect until the spring 2027 schedule is confirmed;
there is no automatic switch back to 8 PM.

When changing the schedule, update the hours throughout the HTML pages (including
navigation, banners, footers, location details, FAQs, metadata, and JSON-LD),
the status and closure fallback text in `assets/js/script.js`, and `llms.txt`.
Keep partner businesses' own hours separate and Chattanooga marked as coming
soon until its opening is confirmed. Deploy through the normal website workflow.

### Holiday hours (December 2026)

Sevierville and Ooltewah are open 8 AM–5 PM on Christmas Eve (December 24)
and New Year's Eve (December 31), and closed on Christmas Day (December 25).
The location pages have a `#holiday-hours` section and date-specific JSON-LD;
the homepage also includes these exceptions in its business structured data.

The small festive banner links to both locations' holiday hours and is visible
during December 2026. `HOLIDAY_HOURS` in `assets/js/script.js` drives the menus,
location selector, hours summaries, and today's hours on location pages using
`America/New_York` time, regardless of the visitor's time zone. It rechecks the
date every minute and when a tab becomes visible or regains focus. Regular
winter hours return automatically after each exception; the banner hides on
January 1, 2027. These dates do not repeat in future years. New Year's Day has
no exception. Chattanooga keeps its coming-soon status.

Maintenance closures override the holiday schedule; a full Christmas Day closure
takes priority over a weather early-closing notice. To update a future holiday
schedule, keep `HOLIDAY_HOURS`, banner dates and copy, location holiday sections,
FAQs, structured data, and `llms.txt` in sync.

Run the date and schedule checks with:

```sh
node --test tests/holiday-hours.test.cjs
```

### Temporary location closures

In `assets/js/script.js`, set the location's value in
`TEMPORARY_LOCATION_CLOSURES` to `true` (for example, `sevierville: true`).
All locations default to `false`. Set it back to `false` when the location reopens.
Deploy the updated file through the normal website workflow and reload to see changes.

This shows an amber notice on the main homepage and the affected location's own
page. Other location pages and all other pages do not show the banner. The
homepage includes each affected location; a location page shows only its own
notice. The location's visible menu status, homepage selector, hours summaries,
and location page still reflect the closure wherever they appear. The notice
says the location is closed today for a mechanical repair, with reopening expected
tomorrow once repairs are complete. If the expected timing changes, edit
`TEMPORARY_CLOSURE_MESSAGE` in the same file. Regular hours, metadata, and
structured data remain unchanged. Multiple locations can be flagged independently.

### Inclement weather / early closing

In `assets/js/script.js`, set the affected location's value in
`INCLEMENT_WEATHER_CLOSURES` to `true`, then push/deploy as usual. All weather
flags default to `false`. Set them back to `false` when regular hours resume.

The amber notice says the location is closing early today due to inclement
weather and directs visitors to Google for updated hours, with a Google Maps
link for that location. This banner follows the same homepage / affected location
page scope as maintenance notices. Menu statuses, the homepage selector, hours summaries,
and the location page also show the early closing notice without specific times.

Flags are independent for `sevierville`, `ooltewah` (9025 Jac Cate Rd), and
`chattanooga` (the planned TN-58 location). If both a maintenance closure and
weather flag are `true` for the same location, maintenance takes priority
everywhere for that location. Other locations still show their own notices.
