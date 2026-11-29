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

### Temporary location closures

In `assets/js/script.js`, set the location's value in
`TEMPORARY_LOCATION_CLOSURES` to `true` (for example, `sevierville: true`).
All locations default to `false`. Set it back to `false` when the location reopens.
Deploy the updated file through the normal website workflow and reload to see changes.

This shows an amber notice across the site and updates the location's visible
menu status, homepage selector, hours summaries, and location page. The notice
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
link for that location. Menu statuses, the homepage selector, hours summaries,
and the location page also show the early closing notice without specific times.

Flags are independent for `sevierville`, `ooltewah` (9025 Jac Cate Rd), and
`chattanooga` (the planned TN-58 location). If both a maintenance closure and
weather flag are `true` for the same location, maintenance takes priority
everywhere for that location. Other locations still show their own notices.
