const nationalRules = {
  LK: "Under section 6(2) of the Intellectual Property Act, No. 36 of 2003, qualifying works are protected by the fact of their creation without registration. Original computer programs are included under section 6(1)(a).",
  GB: "Under sections 1 and 3 of the Copyright, Designs and Patents Act 1988, original computer programs qualify as literary works. Copyright arises when the work is recorded, without registration.",
  US: "Under 17 U.S.C. § 102(a), copyright arises when original works, including eligible computer code, are fixed in a tangible medium. Registration is separate and can affect enforcement and remedies.",
  CA: "Under sections 2 and 5 of the Copyright Act, qualifying original computer programs are protected as literary works. Copyright subsists without registration where the Act’s eligibility requirements are met.",
  AU: "Under sections 10 and 32 of the Copyright Act 1968, copyright subsists in qualifying original computer programs as literary works without registration.",
  NZ: "Under sections 2 and 14 of the Copyright Act 1994, copyright subsists in qualifying original computer programs as literary works without registration.",
  IN: "Under sections 2(o) and 13 of the Copyright Act, 1957, qualifying original computer programs are protected as literary works without registration.",
  DE: "Under section 69a of the Copyright Act (Urheberrechtsgesetz), computer programs that are their authors’ own intellectual creations are protected without registration.",
  FR: "Under Articles L111-1 and L112-2(13°) of the Intellectual Property Code, copyright in qualifying original software arises on creation without registration.",
  JP: "Under Articles 10(1)(ix) and 17(2) of the Copyright Act, qualifying program works are protected without registration or other formalities.",
};

const euCountries = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" "));
const euRule = "National law implementing Article 1 of Directive 2009/24/EC protects qualifying original computer programs as literary works without registration.";
const internationalRule = "Copyright in qualifying Platform materials arises automatically where the applicable law provides for it. Where the Berne Convention applies, Article 5(2) provides protection without formalities for rights under the Convention outside the work’s country of origin.";

function displayCountry(country, language) {
  if (!/^[A-Z]{2}$/.test(country) || country === "XX") return "";
  return new Intl.DisplayNames([language], { type: "region", fallback: "none" }).of(country) || "";
}

export function copyrightNotice(country, language = "en") {
  if (language === "si") {
    const place = displayCountry(country, "si");
    const rule = country === "LK"
      ? "2003 අංක 36 දරන බුද්ධිමය දේපළ පනතේ 6(2) වගන්තිය යටතේ, ආරක්ෂාවට සුදුසු නිර්මාණවලට ඒවා නිර්මාණය කළ පමණින් ප්‍රකාශන හිමිකම් ආරක්ෂාව ලැබේ. ඒ සඳහා ලියාපදිංචිය අවශ්‍ය නැත. 6(1)(a) වගන්තියට අනුව මුල් පරිගණක වැඩසටහන්ද මේ යටතේ ආරක්ෂා වේ."
      : "අදාළ නීතිය අනුව, ආරක්ෂාවට සුදුසු වේදිකා ද්‍රව්‍යවලට ප්‍රකාශන හිමිකම් ආරක්ෂාව ස්වයංක්‍රීයව ලැබිය හැකිය. බර්න් සම්මුතිය අදාළ වන විට, නිර්මාණයේ මූලාරම්භක රටෙන් පිටත එම සම්මුතිය යටතේ හිමි අයිතිවාසිකම් සඳහා 5(2) වගන්තිය අනුව විධිමත් පියවර අවශ්‍ය නොවේ.";
    return `15.17A ප්‍රකාශන හිමිකම් ආරක්ෂාව${place ? ` — ${place}` : ""}. ${rule} මෙම දැනුම්දීම ගිවිසුමට අදාළ නීතිය, අනිවාර්ය අයිතිවාසිකම් හෝ නීතිමය ව්‍යතිරේක වෙනස් නොකරයි.`;
  }

  const place = displayCountry(country, "en");
  const rule = nationalRules[country] || (euCountries.has(country) ? euRule : internationalRule);
  return `15.17A Copyright protection${place ? ` — ${place}` : ""}. ${rule} This notice explains local copyright protection. The Agreement’s governing law, mandatory rights and statutory exceptions continue to apply.`;
}

export function withCopyrightNotice(sections, country, language) {
  const notice = copyrightNotice(country, language);
  return sections.flatMap(section => {
    const nextClause = section.search(/^15\.18 /m);
    if (nextClause === -1) return [section];
    if (nextClause === 0) return [notice, section];
    return [section.slice(0, nextClause).trimEnd(), notice, section.slice(nextClause)];
  });
}
