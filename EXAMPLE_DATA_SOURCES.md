# Local example data

## Coverage

| Data | Coverage |
| --- | --- |
| Currency decisions | 250 country and territory entries, including Antarctica with no currency example |
| Vehicle models | 123 reported 2025 market leaders and one Sri Lanka used-import example |
| Registration examples | 88 markets |
| Both a model and a registration example | 84 markets |

The complete inventory is in `reports/local-examples.csv`. The website uses the country selected by the visitor or suggested by the trusted edge. It does not infer a model or plate for markets without a recorded example. A currency is not assigned to Antarctica.

## Sources and interpretation

- [2025 country vehicle ranking](https://www.autopunditz.com/post/top-selling-cars-by-country-2025) reports market leaders based on Car Industry Analysis. Categories and coverage differ by market. A model family or light commercial vehicle may lead. These are 2025 results, not a live ranking or the most common vehicle in the national fleet.
- [Sri Lanka registration reporting](https://www.ft.lk/top-story/Vehicle-registrations-surge-in-December-2025-to-10-year-high/26-787250) identifies the Wagon R as a major used-import model in December 2025. It is presented as a popular example, not a verified full-year number-one model.
- [Unicode CLDR 49 territory information](https://www.unicode.org/cldr/charts/49/supplemental/territory_information.html) is the basis for currency defaults. Unicode CLDR data is © Unicode, Inc. and distributed under the [Unicode License V3](https://www.unicode.org/license.txt). Where several currencies appear, the example chooses one common local currency. For Zimbabwe the example uses ZWG; for Panama it uses PAB. Check local policy before issuing real invoices.
- Registration patterns were informed by the [DTK format reference](https://www.dtksoft.com/files/plate-formats.pdf), [Plate Atlas](https://github.com/timii/plate-atlas/) and the [Sri Lanka series reference](https://hirantha.me/tools/sri-lanka-vehicle-number-plate-checker). Plate Atlas code is MIT-licensed; its data notice describes the separate rights in underlying material. Examples here are synthetic, sometimes regional or historical, and are not authoritative validation rules. No plate images are copied.

Invoice amounts are illustrative local-currency amounts, not conversions, market quotes, tax calculations or compliant tax invoices. Subscription calculations and payment amounts remain in USD. No live exchange rates are used.

Refresh the rankings, plate formats and currencies periodically. Obtain local review before treating a plate pattern as validation or an invoice as a legal document.
