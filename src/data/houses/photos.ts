/** Every photo is a local webp of a Wikimedia Commons file; the licence and author were read from the file page
 * on 2026-12-25. Listed in public/media/houses/ATTRIBUTION.txt. A photo of a place shows the land a house is tied to,
 * a manuscript page shows how later centuries pictured a story: neither is a portrait or a device of the house. */
import type { HousePhoto } from './types'

export const PHOTOS: Record<string, HousePhoto[]> = {
  "suren": [
    {
      "id": "khwaja",
      "src": "/media/houses/suren-khwaja.webp",
      "caption": "کوه خواجه در میان دریاچهٔ هامون، سیستان. منبع‌ها سیستان را جایگاه خاندان سورن می‌دانند.",
      "page": "https://commons.wikimedia.org/wiki/File:%DA%A9%D9%88%D9%87_%D8%AE%D9%88%D8%A7%D8%AC%D9%87_%D9%BE%D8%A7%D9%86%D9%88%D8%B1%D8%A7%D9%85%D8%A7.jpg",
      "author": "Ahmad.abbasi.m",
      "license": "CC BY-SA 4.0",
      "ratio": 1.931
    },
    {
      "id": "archer",
      "src": "/media/houses/suren-archer.webp",
      "caption": "سوار تیرانداز پارتی بر لوحی سفالین از روزگار اشکانی. سپاه سورنا در حران بیشتر از چنین سوارانی بود.",
      "page": "https://commons.wikimedia.org/wiki/File:Parthian_mounted_archer.jpg",
      "author": "Jona Lendering (Livius.org)",
      "license": "CC0",
      "ratio": 1.0
    },
    {
      "id": "harran",
      "src": "/media/houses/suren-harran.webp",
      "caption": "حران، در جنوب ترکیهٔ امروز. نبرد سال ۵۳ پ.م. در دشت نزدیک همین شهر بود.",
      "page": "https://commons.wikimedia.org/wiki/File:Harran_(3).jpg",
      "author": "Buda2000",
      "license": "CC BY-SA 4.0",
      "ratio": 1.499
    },
    {
      "id": "gondophares",
      "src": "/media/houses/suren-gondophares.webp",
      "caption": "سکهٔ گندفر، شاه هندوپارتی سدهٔ یکم م. پیوند دودمان او با خاندان سورن فرضیهٔ هرتسفلد است.",
      "page": "https://commons.wikimedia.org/wiki/File:GondopharesFineCoin.jpg",
      "author": "World Imaging",
      "license": "CC BY-SA 3.0",
      "ratio": 2.013
    },
    {
      "id": "kaba",
      "src": "/media/houses/kaba.webp",
      "caption": "کعبهٔ زردشت در نقش رستم. کتیبهٔ شاپور یکم بر دیوارهای پایین همین بناست و نام خاندان‌های بزرگ در آن آمده است.",
      "page": "https://commons.wikimedia.org/wiki/File:Kabe_Zartosht-6.JPG",
      "author": "TruthBeethoven",
      "license": "CC BY-SA 3.0",
      "ratio": 1.333
    }
  ],
  "karen": [
    {
      "id": "sukhra",
      "src": "/media/houses/karen-sukhra.webp",
      "caption": "پیروزی سوفرای (سوخرا) بر هیتالیان؛ برگی از شاهنامهٔ شاه‌تهماسبی، حدود ۱۵۳۰ تا ۱۵۳۵ م. این نگاره هزار سال پس از سوخرا کشیده شده است.",
      "page": "https://commons.wikimedia.org/wiki/File:Sukhra_defeating_the_Hephthalites.jpg",
      "author": "منسوب به باشدان قرا",
      "license": "Public domain",
      "museum": "موزهٔ متروپولیتن، نیویورک",
      "ratio": 1.261
    },
    {
      "id": "nahavand",
      "src": "/media/houses/karen-nahavand.webp",
      "caption": "دژ نهاوند در طرحی از اوژن فلاندن، سدهٔ نوزدهم م. نهاوند را جایگاه کهن خاندان کارن دانسته‌اند.",
      "page": "https://commons.wikimedia.org/wiki/File:Castle_Nahavend_by_Eug%C3%A8ne_Flandin.jpg",
      "author": "Eugène Flandin",
      "license": "Public domain",
      "ratio": 1.926
    },
    {
      "id": "kaba",
      "src": "/media/houses/kaba.webp",
      "caption": "کعبهٔ زردشت در نقش رستم. کتیبهٔ شاپور یکم بر دیوارهای پایین همین بناست و نام خاندان‌های بزرگ در آن آمده است.",
      "page": "https://commons.wikimedia.org/wiki/File:Kabe_Zartosht-6.JPG",
      "author": "TruthBeethoven",
      "license": "CC BY-SA 3.0",
      "ratio": 1.333
    },
    {
      "id": "kavad",
      "src": "/media/houses/karen-kavad.webp",
      "caption": "سکهٔ زرین قباد یکم، شاهی که در آغاز کار باج کشورش به سوخرا می‌رسید.",
      "page": "https://commons.wikimedia.org/wiki/File:Coin_of_Kavad_I,_Susa_mint.jpg",
      "author": "Classical Numismatic Group",
      "license": "CC BY-SA 3.0",
      "ratio": 2.091
    }
  ],
  "mihran": [
    {
      "id": "battle",
      "src": "/media/houses/mihran-battle.webp",
      "caption": "نبرد بهرام چوبین با ساوه‌شاه؛ برگی از شاهنامه‌ای ساخت شیراز، حدود ۱۵۶۰ م.",
      "page": "https://commons.wikimedia.org/wiki/File:The_Battle_between_Bahram_Chubina_and_Sava_Shah_LACMA_M.2009.44.1_(3_of_9).jpg",
      "author": "نگارگر ناشناس",
      "license": "Public domain",
      "museum": "موزهٔ هنر شهرستان لس‌آنجلس (M.2009.44.1)",
      "ratio": 1.515
    },
    {
      "id": "rey",
      "src": "/media/houses/mihran-rey.webp",
      "caption": "بازماندهٔ باروی ری. مهران‌ها مرزبانان موروثی این شهر بودند.",
      "page": "https://commons.wikimedia.org/wiki/File:Rey_Castle_-_04.jpg",
      "author": "Amin Noubahar",
      "license": "CC BY-SA 4.0",
      "ratio": 1.499
    },
    {
      "id": "kaba",
      "src": "/media/houses/kaba.webp",
      "caption": "کعبهٔ زردشت در نقش رستم. کتیبهٔ شاپور یکم بر دیوارهای پایین همین بناست و نام خاندان‌های بزرگ در آن آمده است.",
      "page": "https://commons.wikimedia.org/wiki/File:Kabe_Zartosht-6.JPG",
      "author": "TruthBeethoven",
      "license": "CC BY-SA 3.0",
      "ratio": 1.333
    },
    {
      "id": "coin",
      "src": "/media/houses/mihran-coin.webp",
      "caption": "سکهٔ بهرام چوبین، ضرب سال ۵۹۰ م.",
      "page": "https://commons.wikimedia.org/wiki/File:Coin_of_Bahram_Chobin,_Susa_mint.jpg",
      "author": "Classical Numismatic Group",
      "license": "CC BY-SA 3.0",
      "ratio": 2.02
    }
  ],
  "ispahbudhan": [
    {
      "id": "taq",
      "src": "/media/houses/ispahbudhan-taq.webp",
      "caption": "تاق‌بستان نزدیک کرمانشاه. «مجمل‌التواریخ» نام این‌جا را به بسطام، دایی خسرو پرویز، می‌رساند.",
      "page": "https://commons.wikimedia.org/wiki/File:%D8%AA%D8%A7%D9%82%E2%80%8C%D8%A8%D8%B3%D8%AA%D8%A7%D9%86.jpg",
      "author": "Ali Heidari",
      "license": "CC BY-SA 4.0",
      "ratio": 1.499
    },
    {
      "id": "vistahm",
      "src": "/media/houses/ispahbudhan-vistahm.webp",
      "caption": "سکهٔ بسطام، ضرب ری در ۵۹۵ یا ۵۹۶ م.",
      "page": "https://commons.wikimedia.org/wiki/File:Coin_of_Vistahm,_minted_at_Ray_in_595_or_596.jpg",
      "author": "Classical Numismatic Group",
      "license": "CC BY-SA 3.0",
      "ratio": 1.062
    },
    {
      "id": "rostam",
      "src": "/media/houses/ispahbudhan-rostam.webp",
      "caption": "کشته شدن رستم، سپهسالار یزدگرد، در قادسیه؛ نگاره‌ای از شاهنامه‌ای از سدهٔ هفدهم م.",
      "page": "https://commons.wikimedia.org/wiki/File:Rustam,_Yazdigird%27s_general,_slain_by_Sa%27d,_the_son_of_Vaqqas_the_Arab_-_The_New_York_Public_Library_Digital_Collections_(cropped).jpg",
      "author": "درویش عبدی",
      "license": "Public domain",
      "museum": "کتابخانهٔ عمومی نیویورک",
      "ratio": 0.661
    }
  ],
  "varaz": [
    {
      "id": "hunt",
      "src": "/media/houses/varaz-hunt.webp",
      "caption": "شکار گراز در نقش‌برجستهٔ تاق‌بستان، از روزگار خسرو پرویز. گراز در هنر ساسانی فراوان است. این نقش نشان خاندان وراز نیست.",
      "page": "https://commons.wikimedia.org/wiki/File:IranTaqIBustanEberjagdKhosrowsII.jpg",
      "author": "Ziegler175",
      "license": "CC BY-SA 4.0",
      "ratio": 1.246
    },
    {
      "id": "kaba",
      "src": "/media/houses/kaba.webp",
      "caption": "کعبهٔ زردشت در نقش رستم. کتیبهٔ شاپور یکم بر دیوارهای پایین همین بناست و نام خاندان‌های بزرگ در آن آمده است.",
      "page": "https://commons.wikimedia.org/wiki/File:Kabe_Zartosht-6.JPG",
      "author": "TruthBeethoven",
      "license": "CC BY-SA 3.0",
      "ratio": 1.333
    }
  ],
  "spandiyadh": [
    {
      "id": "esfandiyar",
      "src": "/media/houses/spandiyadh-esfandiyar.webp",
      "caption": "رستم تیر دوشاخه را به چشم اسفندیار می‌زند؛ برگی از دست‌نویسی از شاهنامه.",
      "page": "https://commons.wikimedia.org/wiki/File:Rostam_toetet_esfandyar.jpg",
      "author": "نگارگر ناشناس",
      "license": "Public domain",
      "museum": "کتابخانهٔ دولتی برلین (Ms. or. fol. 4251)",
      "ratio": 0.596
    },
    {
      "id": "cheshmeh",
      "src": "/media/houses/spandiyadh-cheshmeh.webp",
      "caption": "چشمه‌علی در ری. طبری جایگاه خاندان اسپندیاد را ری می‌داند.",
      "page": "https://commons.wikimedia.org/wiki/File:Rey_-_Cheshmeh_Ali.jpg",
      "author": "Alireza Javaheri",
      "license": "CC BY 3.0",
      "ratio": 1.333
    }
  ],
  "zik": [
    {
      "id": "takht",
      "src": "/media/houses/zik-takht.webp",
      "caption": "تخت سلیمان در آذربایجان غربی، جای آتشکدهٔ آذرگشنسپ. این عکس فقط سرزمین را نشان می‌دهد و پیوندی با خاندان زیک ندارد.",
      "page": "https://commons.wikimedia.org/wiki/File:Takht-e_Soleym%C4%81n_overview.jpg",
      "author": "Stefan Bschorer",
      "license": "CC BY-SA 4.0",
      "ratio": 1.399
    }
  ],
  "landing": [
    {
      "id": "bisotun",
      "src": "/media/houses/bisotun.webp",
      "caption": "نقش‌برجستهٔ بیستون: داریوش، و پشت سرش دو تن از یارانش.",
      "page": "https://commons.wikimedia.org/wiki/File:Behistun_relief_Darius_and_Gaumata.jpg",
      "author": "Patrick C (dynamosquito)",
      "license": "CC BY-SA 2.0",
      "ratio": 0.773
    }
  ]
}
