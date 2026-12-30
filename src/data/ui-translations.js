import { reviewedUiCopy } from "./reviewed-ui-copy.js";

const keys = [
  "Business types", "How it works", "Workshop benefits", "Features", "Subscription Plans", "Contact Us",
  "Benefits", "Plans", "Contact", "Menu", "Expand menu", "Collapse menu", "Main navigation", "Mobile navigation",
  "Language", "Automatic", "Log in to", "Continue with Google", "Sign in with credentials", "Forgot password?", "Sign up",
  "New to KARSTATION?", "Log in / Sign up", "Close sign-in", "Skip to content", "Page content",
  "Privacy Statement", "Terms and Conditions", "Privacy, terms and cookies", "Cookie settings",
  "Continue without cookies", "Allow preference cookies", "I’ve reviewed the Privacy Statement and Terms and Conditions.",
  "One command center for your automotive business.", "The platform for the automotive ecosystem",
  "Compare subscription plans", "Compare", "Choose", "Recommended for growing teams",
  "Business details", "Contact details", "Review your details", "Continue", "Back", "Business name", "Business country",
  "Full name", "Work email", "Mobile number", "Review details", "Learn more", "Built around the vehicle.",
];

const translations = {
  si: [
    "ව්‍යාපාර වර්ග", "ක්‍රියා කරන ආකාරය", "වැඩමුළු ප්‍රතිලාභ", "විශේෂාංග", "දායකත්ව සැලසුම්", "අප අමතන්න",
    "ප්‍රතිලාභ", "සැලසුම්", "අමතන්න", "මෙනුව", "මෙනුව විවෘත කරන්න", "මෙනුව වසන්න", "ප්‍රධාන මෙනුව", "ජංගම මෙනුව",
    "භාෂාව", "ස්වයංක්‍රීය", "පිවිසෙන්න", "Google සමඟ ඉදිරියට යන්න", "වෙනත් පිවිසුම් විස්තර භාවිත කරන්න", "මුරපදය අමතකද?", "ලියාපදිංචි වන්න",
    "KARSTATION වෙත අලුත්ද?", "පිවිසෙන්න / ලියාපදිංචි වන්න", "පිවිසුම් පැනලය වසන්න", "අන්තර්ගතයට යන්න", "පිටුවේ අන්තර්ගතය",
    "පෞද්ගලිකත්ව ප්‍රකාශය", "නියම සහ කොන්දේසි", "පෞද්ගලිකත්වය, නියම සහ කුකී", "කුකී සැකසුම්",
    "කුකී නොමැතිව ඉදිරියට යන්න", "අභිරුචි කුකීවලට ඉඩ දෙන්න", "මම පෞද්ගලිකත්ව ප්‍රකාශය සහ නියම හා කොන්දේසි කියවා බැලුවෙමි.",
    "ඔබේ මෝටර් රථ ව්‍යාපාරය සඳහා එකම මෙහෙයුම් මධ්‍යස්ථානයක්.", "මෝටර් රථ ක්ෂේත්‍රය සඳහා වන වේදිකාව",
    "දායකත්ව සැලසුම් සසඳන්න", "සසඳන්න", "තෝරන්න", "වර්ධනය වන කණ්ඩායම් සඳහා නිර්දේශිතයි",
    "ව්‍යාපාර විස්තර", "සම්බන්ධතා විස්තර", "ඔබේ විස්තර පරීක්ෂා කරන්න", "ඉදිරියට යන්න", "ආපසු", "ව්‍යාපාරයේ නම", "ව්‍යාපාරය පිහිටි රට",
    "සම්පූර්ණ නම", "ව්‍යාපාරික විද්‍යුත් තැපෑල", "ජංගම දුරකථන අංකය", "විස්තර පරීක්ෂා කරන්න", "වැඩිදුර දැනගන්න", "වාහනය කේන්ද්‍ර කරගෙන ගොඩනගා ඇත.",
  ],
  ta: [
    "வணிக வகைகள்", "இது எவ்வாறு செயல்படுகிறது", "பணிமனை நன்மைகள்", "அம்சங்கள்", "சந்தாத் திட்டங்கள்", "எங்களைத் தொடர்புகொள்ளுங்கள்",
    "நன்மைகள்", "திட்டங்கள்", "தொடர்பு", "பட்டி", "பட்டியைத் திற", "பட்டியை மூடு", "முதன்மை வழிசெலுத்தல்", "கைபேசி வழிசெலுத்தல்",
    "மொழி", "தானியங்கி", "உள்நுழையுங்கள்", "Google மூலம் தொடரவும்", "வேறு உள்நுழைவு விவரங்களைப் பயன்படுத்தவும்", "கடவுச்சொல் மறந்துவிட்டதா?", "பதிவுசெய்யுங்கள்",
    "KARSTATION-க்கு புதியவரா?", "உள்நுழைவு / பதிவு", "உள்நுழைவுப் பகுதியை மூடு", "உள்ளடக்கத்திற்குச் செல்லவும்", "பக்க உள்ளடக்கம்",
    "தனியுரிமை அறிக்கை", "விதிமுறைகளும் நிபந்தனைகளும்", "தனியுரிமை, விதிமுறைகள் மற்றும் குக்கீகள்", "குக்கீ அமைப்புகள்",
    "குக்கீகள் இல்லாமல் தொடரவும்", "விருப்பக் குக்கீகளை அனுமதிக்கவும்", "தனியுரிமை அறிக்கையையும் விதிமுறைகளையும் நிபந்தனைகளையும் படித்தேன்.",
    "உங்கள் வாகன வணிகத்திற்கான ஒரே செயல்பாட்டு மையம்.", "வாகனத் துறைக்கான தளம்",
    "சந்தாத் திட்டங்களை ஒப்பிடுங்கள்", "ஒப்பிடு", "தேர்ந்தெடு", "வளர்ந்து வரும் குழுக்களுக்குப் பரிந்துரைக்கப்படுகிறது",
    "வணிக விவரங்கள்", "தொடர்பு விவரங்கள்", "உங்கள் விவரங்களைச் சரிபார்க்கவும்", "தொடரவும்", "பின்னால்", "வணிகப் பெயர்", "வணிகம் இயங்கும் நாடு",
    "முழுப் பெயர்", "பணி மின்னஞ்சல்", "கைபேசி எண்", "விவரங்களைச் சரிபார்க்கவும்", "மேலும் அறிய", "வாகனத்தை மையமாகக் கொண்டு உருவாக்கப்பட்டது.",
  ],
  fr: ["Types d’entreprises","Fonctionnement","Atouts pour les ateliers","Fonctionnalités","Abonnements","Nous contacter","Atouts","Offres","Contact","Menu","Ouvrir le menu","Fermer le menu","Navigation principale","Navigation mobile","Langue","Automatique","Se connecter à","Continuer avec Google","Utiliser d’autres identifiants","Mot de passe oublié ?", "S’inscrire","Vous découvrez KARSTATION ?","Connexion / Inscription","Fermer la connexion","Aller au contenu","Contenu de la page","Déclaration de confidentialité","Conditions générales","Confidentialité, conditions et cookies","Paramètres des cookies","Continuer sans cookies","Autoriser les cookies de préférence","J’ai pris connaissance de la déclaration de confidentialité et des conditions générales.","Un seul centre de pilotage pour votre activité automobile.","La plateforme de l’écosystème automobile","Comparer les abonnements","Comparer","Choisir","Recommandé pour les équipes en croissance","Informations sur l’entreprise","Coordonnées","Vérifiez vos informations","Continuer","Retour","Nom de l’entreprise","Pays de l’entreprise","Nom complet","E-mail professionnel","Numéro de mobile","Vérifier les informations","En savoir plus","Conçu autour du véhicule."],
  de: ["Unternehmenstypen","So funktioniert es","Vorteile für Werkstätten","Funktionen","Abos","Kontakt","Vorteile","Tarife","Kontakt","Menü","Menü öffnen","Menü schließen","Hauptnavigation","Mobile Navigation","Sprache","Automatisch","Anmelden bei","Mit Google fortfahren","Andere Anmeldedaten verwenden","Passwort vergessen?","Registrieren","Neu bei KARSTATION?","Anmelden / Registrieren","Anmeldung schließen","Zum Inhalt springen","Seiteninhalt","Datenschutzerklärung","Allgemeine Geschäftsbedingungen","Datenschutz, Bedingungen und Cookies","Cookie-Einstellungen","Ohne Cookies fortfahren","Präferenz-Cookies zulassen","Ich habe die Datenschutzerklärung und die allgemeinen Geschäftsbedingungen gelesen.","Eine zentrale Plattform für Ihr Kfz-Unternehmen.","Die Plattform für das automobile Ökosystem","Abos vergleichen","Vergleichen","Auswählen","Für wachsende Teams empfohlen","Unternehmensdaten","Kontaktdaten","Daten überprüfen","Weiter","Zurück","Unternehmensname","Land des Unternehmens","Vollständiger Name","Geschäftliche E-Mail-Adresse","Mobilnummer","Daten überprüfen","Mehr erfahren","Das Fahrzeug steht im Mittelpunkt."],
  es: ["Tipos de negocio","Cómo funciona","Ventajas para talleres","Funciones","Planes de suscripción","Contáctanos","Ventajas","Planes","Contacto","Menú","Abrir menú","Cerrar menú","Navegación principal","Navegación móvil","Idioma","Automático","Iniciar sesión en","Continuar con Google","Usar otras credenciales","¿Olvidaste tu contraseña?","Registrarse","¿Es tu primera vez en KARSTATION?","Iniciar sesión / Registrarse","Cerrar inicio de sesión","Ir al contenido","Contenido de la página","Declaración de privacidad","Términos y condiciones","Privacidad, términos y cookies","Configuración de cookies","Continuar sin cookies","Permitir cookies de preferencias","He revisado la declaración de privacidad y los términos y condiciones.","Un único centro de control para tu negocio de automoción.","La plataforma para el ecosistema de automoción","Comparar planes de suscripción","Comparar","Elegir","Recomendado para equipos en crecimiento","Datos de la empresa","Datos de contacto","Revisa tus datos","Continuar","Atrás","Nombre de la empresa","País de la empresa","Nombre completo","Correo electrónico de trabajo","Número de móvil","Revisar los datos","Más información","Diseñado en torno al vehículo."],
  it: ["Tipi di attività","Come funziona","Vantaggi per le officine","Funzionalità","Abbonamenti","Contattaci","Vantaggi","Piani","Contatti","Menu","Apri menu","Chiudi menu","Navigazione principale","Navigazione mobile","Lingua","Automatico","Accedi a","Continua con Google","Usa altre credenziali","Password dimenticata?","Registrati"],
  pt: ["Tipos de empresa","Como funciona","Benefícios para oficinas","Funcionalidades","Planos de assinatura","Fale conosco","Benefícios","Planos","Contato","Menu","Abrir menu","Fechar menu","Navegação principal","Navegação móvel","Idioma","Automático","Entrar em","Continuar com Google","Usar outras credenciais","Esqueceu a senha?","Cadastre-se"],
  ar: ["أنواع الأنشطة التجارية","كيف يعمل","مزايا الورش","الميزات","خطط الاشتراك","اتصل بنا","المزايا","الخطط","اتصال","القائمة","فتح القائمة","إغلاق القائمة","التنقل الرئيسي","التنقل على الهاتف","اللغة","تلقائي","تسجيل الدخول إلى","المتابعة باستخدام Google","استخدم بيانات اعتماد أخرى","هل نسيت كلمة المرور؟","إنشاء حساب"],
  hi: ["व्यवसाय के प्रकार","यह कैसे काम करता है","वर्कशॉप के लाभ","सुविधाएँ","सदस्यता योजनाएँ","संपर्क करें","लाभ","योजनाएँ","संपर्क","मेनू","मेनू खोलें","मेनू बंद करें","मुख्य नेविगेशन","मोबाइल नेविगेशन","भाषा","स्वचालित","लॉग इन करें","Google से जारी रखें","अन्य लॉगिन विवरण इस्तेमाल करें","पासवर्ड भूल गए?","साइन अप करें"],
  nl: ["Bedrijfstypen","Hoe het werkt","Voordelen voor werkplaatsen","Functies","Abonnementen","Contact","Voordelen","Pakketten","Contact","Menu","Menu openen","Menu sluiten","Hoofdnavigatie","Mobiele navigatie","Taal","Automatisch"],
  ja: ["業種","仕組み","整備工場のメリット","機能","サブスクリプションプラン","お問い合わせ","メリット","プラン","お問い合わせ","メニュー","メニューを開く","メニューを閉じる","メインナビゲーション","モバイルナビゲーション","言語","自動"],
  zh: ["企业类型","运作方式","维修厂优势","功能","订阅方案","联系我们","优势","方案","联系","菜单","打开菜单","关闭菜单","主导航","移动导航","语言","自动"],
  ko: ["업종","이용 방법","정비소 혜택","기능","구독 요금제","문의하기","혜택","요금제","문의","메뉴","메뉴 열기","메뉴 닫기","기본 탐색","모바일 탐색","언어","자동"],
  ru: ["Типы бизнеса","Как это работает","Преимущества для автосервисов","Возможности","Тарифы","Связаться с нами","Преимущества","Тарифы","Контакты","Меню","Открыть меню","Закрыть меню","Основная навигация","Мобильная навигация","Язык","Автоматически"],
  id: ["Jenis usaha","Cara kerja","Manfaat untuk bengkel","Fitur","Paket langganan","Hubungi kami","Manfaat","Paket","Kontak","Menu","Buka menu","Tutup menu","Navigasi utama","Navigasi seluler","Bahasa","Otomatis"],
  tr: ["İşletme türleri","Nasıl çalışır","Servis avantajları","Özellikler","Abonelik planları","Bize ulaşın","Avantajlar","Planlar","İletişim","Menü","Menüyü aç","Menüyü kapat","Ana gezinme","Mobil gezinme","Dil","Otomatik"],
};

export const uiTranslations = Object.fromEntries(Object.entries(translations).map(([language, values]) => [
  language, Object.fromEntries(values.map((value, index) => [keys[index], value])),
]));

const additionalMessages = {
  "Continue without optional cookies": {
    si: "අත්‍යවශ්‍ය නොවන කුකී නොමැතිව ඉදිරියට යන්න",
    ta: "விருப்பக் குக்கீகள் இல்லாமல் தொடரவும்",
    fr: "Continuer sans cookies facultatifs",
    de: "Ohne optionale Cookies fortfahren",
    es: "Continuar sin cookies opcionales",
  },
  "Optional preference cookies remember your choice and theme. You can change your choice in Cookie settings at any time.": {
    si: "අභිරුචි කුකී ඔබේ තේරීම සහ දර්ශන තේමාව මතක තබා ගනී. ඕනෑම වේලාවක කුකී සැකසුම් තුළින් ඔබේ තේරීම වෙනස් කළ හැකිය.",
    ta: "விருப்பக் குக்கீகள் உங்கள் தேர்வையும் தோற்ற அமைப்பையும் நினைவில் வைக்கும். குக்கீ அமைப்புகளில் உங்கள் தேர்வை எப்போது வேண்டுமானாலும் மாற்றலாம்.",
    fr: "Les cookies facultatifs mémorisent votre choix et votre thème. Vous pouvez modifier votre choix à tout moment dans les paramètres des cookies.",
    de: "Optionale Cookies speichern Ihre Auswahl und Ihr Design. Sie können Ihre Auswahl jederzeit in den Cookie-Einstellungen ändern.",
    es: "Las cookies opcionales guardan tu elección y el tema visual. Puedes cambiar tu elección en cualquier momento en la configuración de cookies.",
  },
  "Take control of jobs, stock and cash from day one. See where you can improve profit margins and decide where to grow next.": {
    si: "පළමු දිනයේ සිටම වැඩ, තොග සහ මුදල් පාලනය කරන්න. ලාභ ආන්තික වැඩි කළ හැකි තැන් හඳුනාගෙන ව්‍යාපාරය වර්ධනය කළ යුතු අංශ තීරණය කරන්න.",
    ta: "முதல் நாளிலிருந்தே பணிகள், சரக்கு மற்றும் பணப்புழக்கத்தைக் கட்டுப்படுத்துங்கள். லாப விகிதங்களை எங்கு மேம்படுத்தலாம் என்பதைக் கண்டறிந்து, அடுத்து எங்கு வளர வேண்டும் என முடிவெடுங்கள்.",
    fr: "Maîtrisez vos interventions, vos stocks et votre trésorerie dès le premier jour. Repérez les marges que vous pouvez améliorer et choisissez vos prochaines priorités de développement.",
    de: "Behalten Sie Aufträge, Lagerbestand und Liquidität von Anfang an im Blick. Erkennen Sie, wo Sie Ihre Margen verbessern und Ihr Geschäft weiterentwickeln können.",
    es: "Controla los trabajos, las existencias y la tesorería desde el primer día. Detecta dónde puedes mejorar tus márgenes y decide cómo seguir creciendo.",
    ar: "أدر أعمال الورشة والمخزون والسيولة منذ اليوم الأول. حدّد فرص تحسين هوامش الربح واختر مجالات النمو التالية.",
  },
  "One command center for your automotive business.": {
    it: "Un unico centro operativo per la tua attività automobilistica.",
    pt: "Um único centro de comando para o seu negócio automotivo.",
    ar: "مركز تحكم واحد لإدارة أعمالك في قطاع السيارات.",
    hi: "आपके ऑटोमोटिव व्यवसाय के लिए एक ही संचालन केंद्र।",
    nl: "Eén centraal platform voor uw autobedrijf.",
    ja: "自動車ビジネスを一元管理するプラットフォーム。",
    zh: "一站式管理您的汽车业务。",
    ko: "자동차 비즈니스를 한곳에서 관리하세요.",
    ru: "Единый центр управления вашим автомобильным бизнесом.",
    id: "Satu pusat kendali untuk bisnis otomotif Anda.",
    tr: "Otomotiv işletmeniz için tek bir yönetim merkezi.",
  },
  "Compare subscription plans": {
    it: "Confronta gli abbonamenti", pt: "Compare os planos de assinatura", ar: "قارن خطط الاشتراك",
    hi: "सदस्यता योजनाओं की तुलना करें", nl: "Vergelijk abonnementen", ja: "サブスクリプションプランを比較",
    zh: "比较订阅方案", ko: "구독 요금제 비교", ru: "Сравнить тарифы", id: "Bandingkan paket langganan", tr: "Abonelik planlarını karşılaştırın",
  },
  "Manage the workshop from the first estimate through payment and reporting.": {
    si: "පළමු ඇස්තමේන්තුවේ සිට ගෙවීම් සහ වාර්තාකරණය දක්වා වැඩමුළුව කළමනාකරණය කරන්න.",
    ta: "முதல் மதிப்பீட்டிலிருந்து பணம் செலுத்துதல் மற்றும் அறிக்கையிடுதல் வரை பணிமனையை நிர்வகிக்கவும்.",
    fr: "Gérez votre atelier du premier devis jusqu’au règlement et aux rapports.",
    de: "Verwalten Sie Ihre Werkstatt vom ersten Kostenvoranschlag bis zur Zahlung und Berichterstattung.",
    es: "Gestiona el taller desde el primer presupuesto hasta el pago y los informes.",
  },
};

for (const [message, localized] of Object.entries(additionalMessages)) {
  for (const [language, value] of Object.entries(localized)) {
    uiTranslations[language][message] = value;
  }
}

for (const [language, messages] of Object.entries(reviewedUiCopy)) {
  Object.assign(uiTranslations[language] ??= {}, messages);
}
