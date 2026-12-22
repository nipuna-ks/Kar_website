# KARSTATION localization QA

21 December 2026

## Results

- Production assets built successfully. All 22 automated tests passed, including the 10,500 simulated subscription cases from the prior audit.
- The local example mapping was checked for all 250 supported country and territory entries. 249 have a currency default. Antarctica has none.
- There are 124 model examples, 88 registration examples and 84 markets with both. Coverage and missing entries appear in `reports/local-examples.csv`.
- React fixture tests confirmed separate make, model and currency fields on How it works. I Counter and Profit and Loss examples switch between GBP and LKR when the selected country changes. Subscription prices remain in USD.
- The Google Cloud Translation integration uses the existing server-side translation endpoint and supports user language selection in every market. Tests use a mocked translation service.

## Limitations and release checks

- The 2025 market leaders come from a published secondary ranking. They do not establish the most common vehicle in every national fleet. Sri Lanka uses a reported popular used-import example. Markets without reliable rankings have no model example.
- Registration samples are illustrative and may represent a particular region or older series. They are unsuitable for validating actual registrations. Uncovered markets show an unavailable message.
- Invoice amounts are illustrative in the selected local currency. No live exchange rates, taxes or legal invoice rules are applied.
- Google translations require the separate Cloud Translation API key and billing configuration described in the README. Live translation, regional geolocation and visual browser rendering were not verified. Review translated legal and consent text before publication.
- Real payments, DRP, authentication and the original hosted Site remain outside this standalone package. No live website was deployed.

See `EXAMPLE_DATA_SOURCES.md` for data references and coverage.
