(function () {
  "use strict";

  const manifest = window.SIGNAL_FIELD_MANIFEST || [];
  const manifestByFilename = new Map(manifest.map((record) => [record.filename, record]));

  const groups = {
    urban: {
      label: "URBAN SIGNAL / WAYFINDING",
      files: [
        "IMG_0756.jpeg", "IMG_3309.jpeg", "IMG_3315.jpeg", "IMG_3708.jpeg",
        "IMG_4003.jpeg", "IMG_4687.jpeg", "IMG_5086.jpeg", "IMG_9078.jpeg",
        "IMG_9128.jpeg", "IMG_9131.jpeg", "IMG_9132.jpeg", "IMG_9195_still.jpeg",
        "IMG_9224.jpeg", "IMG_9475.jpeg", "IMG_9535.jpeg",
      ],
    },
    commerce: {
      label: "COMMERCE / FOOD / PACKAGING",
      files: [
        "IMG_0305.jpeg", "IMG_0883.jpeg", "IMG_1014.jpeg", "IMG_1299.jpeg",
        "IMG_1603.jpeg", "IMG_1616.jpeg", "IMG_1617.jpeg", "IMG_3792.jpeg",
        "IMG_7160.jpeg", "IMG_7164.jpeg", "IMG_9119.jpeg", "IMG_9394.jpeg",
        "IMG_9396.jpeg", "IMG_9446_still.jpeg", "IMG_9795.jpeg",
      ],
    },
    material: {
      label: "MATERIAL / PRINT / LETTERFORMS",
      files: [
        "2DD9EEEA-74C1-48D6-B821-7D817466DE3F.jpeg", "IMG_0048.jpeg",
        "IMG_0256.jpeg", "IMG_0352.jpeg", "IMG_0821.jpeg", "IMG_0832.jpeg",
        "IMG_0839.jpeg", "IMG_0893.jpeg", "IMG_3578.jpeg", "IMG_3611.jpeg",
        "IMG_9297.jpeg", "IMG_9324.jpeg", "IMG_9979.jpeg",
      ],
    },
    personal: {
      label: "PEOPLE / FIELD NOTES / PARTICIPATION",
      files: [
        "IMG_0041.jpeg", "IMG_0057.jpeg", "IMG_0262.jpeg", "IMG_0924.jpeg",
        "IMG_1087.jpeg", "IMG_1141.jpeg", "IMG_1145.jpeg", "IMG_1743.jpeg",
        "IMG_1763.jpeg", "IMG_1776.jpeg", "IMG_1844.jpeg", "IMG_3590.jpeg",
        "IMG_8024.jpeg", "IMG_8990.jpeg",
      ],
    },
    atmosphere: {
      label: "ATMOSPHERE / UNRESOLVED",
      files: ["IMG_0328.jpeg", "IMG_4747.jpeg", "IMG_4845.jpeg"],
    },
  };

  const featuredFiles = new Set([
    "IMG_9132.jpeg", "IMG_9128.jpeg", "IMG_9131.jpeg", "IMG_5086.jpeg",
    "IMG_3708.jpeg", "IMG_0756.jpeg", "IMG_4687.jpeg", "IMG_9535.jpeg",
    "IMG_9224.jpeg", "IMG_9119.jpeg", "IMG_0048.jpeg", "IMG_0352.jpeg",
    "IMG_3578.jpeg", "IMG_9324.jpeg", "2DD9EEEA-74C1-48D6-B821-7D817466DE3F.jpeg",
    "IMG_0839.jpeg", "IMG_1776.jpeg", "IMG_9979.jpeg",
  ]);

  const peopleReviewFiles = new Set([
    "IMG_0041.jpeg", "IMG_0057.jpeg", "IMG_0262.jpeg", "IMG_0821.jpeg",
    "IMG_0832.jpeg", "IMG_0839.jpeg", "IMG_0924.jpeg", "IMG_1087.jpeg",
    "IMG_1141.jpeg", "IMG_1145.jpeg", "IMG_1743.jpeg", "IMG_1763.jpeg",
    "IMG_1776.jpeg", "IMG_1844.jpeg", "IMG_3315.jpeg", "IMG_3590.jpeg",
    "IMG_3792.jpeg", "IMG_5086.jpeg", "IMG_7160.jpeg", "IMG_7164.jpeg",
    "IMG_8024.jpeg", "IMG_8990.jpeg", "IMG_9119.jpeg", "IMG_9132.jpeg",
    "IMG_9195_still.jpeg",
  ]);

  const thirdPartyReviewFiles = new Set([
    "2DD9EEEA-74C1-48D6-B821-7D817466DE3F.jpeg", "IMG_0305.jpeg",
    "IMG_0328.jpeg", "IMG_0839.jpeg", "IMG_0924.jpeg", "IMG_1014.jpeg",
    "IMG_1299.jpeg", "IMG_1603.jpeg", "IMG_1616.jpeg", "IMG_1617.jpeg",
    "IMG_4003.jpeg", "IMG_9119.jpeg", "IMG_9128.jpeg", "IMG_9131.jpeg",
    "IMG_9132.jpeg", "IMG_9324.jpeg", "IMG_9394.jpeg", "IMG_9795.jpeg",
    "IMG_9979.jpeg",
  ]);

  const descriptions = {
    "2DD9EEEA-74C1-48D6-B821-7D817466DE3F.jpeg":
      "Stacks of worn Japanese books, art volumes, and paper-bound texts fill the open timber frontage of Sasaki Chikuhō Shorō, a long-established Kyoto antiquarian bookshop.",
    "IMG_0048.jpeg":
      "Ippei Chaya's Kyoto facade combines a glowing brush-lettered lantern, weathered timber sign, lattice doors, ochre plaster, and a numbered metal plaque.",
    "IMG_0352.jpeg":
      "An album of red circular and square seal impressions rests above pale seal stock, brocade cases, green price cards, and a material certificate in a glass counter.",
    "IMG_0756.jpeg":
      "Large station-scale signs organize Japanese and Latin-script information through strong bands, arrows, and repeated alignment.",
    "IMG_0839.jpeg":
      "A person in a white shirt and sunglasses reads beside the lit Chapter 18 shelves in Kindai University's NOAH33 library, where the displayed title Bowling Alone is visible.",
    "IMG_0883.jpeg":
      "A menu and instruction field layers photographs, Japanese text, Latin letters, numerals, and brightly separated panels.",
    "IMG_1776.jpeg":
      "A black-and-white street photograph shows a person walking past the concrete wall and bilingual sign of Dr. Hayakawa's internal-medicine clinic in Kanazawa.",
    "IMG_3578.jpeg":
      "A participatory calligraphy exercise layers broad black brush marks, the kanji for tea, hiragana, katakana, and partial Latin letters across thin practice sheets.",
    "IMG_3708.jpeg":
      "An isolated wayfinding sign pairs Japanese and romanized place information within a restrained directional layout.",
    "IMG_4687.jpeg":
      "At the north approach to Dotonbori Bridge, a bilingual intersection sign, traffic signals, trees, mascots, and oversized store lettering compete for attention.",
    "IMG_4747.jpeg":
      "A mostly dark frame holds a small illuminated field of lettering and reflected light near its center.",
    "IMG_5086.jpeg":
      "A vertical streetscape layers signs, building edges, utility lines, and a crowd near the bottom of the frame.",
    "IMG_9119.jpeg":
      "At a Jyanbo Sohonten counter, photographic boards advertise takoyaki, okonomiyaki, yakisoba, toppings, and prices above two workers, a customer, and the open griddle.",
    "IMG_9128.jpeg":
      "A deep commercial streetscape opens toward blue sky while signs and building faces compress along the street below.",
    "IMG_9131.jpeg":
      "A street view combines utility lines, bicycles, storefront type, signs, and a tall opening of sky.",
    "IMG_9132.jpeg":
      "A dense Osaka streetscape stacks vertical signs, lantern-like streetlights, overhead lines, shop fronts, and pedestrians beneath open sky.",
    "IMG_9224.jpeg":
      "An AQUA 5-kilogram commercial coin washer arranges payment, remaining time, wash sequence, lid lock, and tub-rinse controls into compact zones.",
    "IMG_9297.jpeg":
      "Illuminated lettering and repeated architectural details emerge from a dark nighttime street scene.",
    "IMG_9324.jpeg":
      "Rows of hand-illustrated offering lanterns repeat beneath the timber eaves of Minatogawa Shrine during its lantern-offering and Kikusui Tenjin summer festival.",
    "IMG_9535.jpeg":
      "A weathered round Japan Post box stands outside Kawakami Shoten in Arima Onsen against timber, bamboo slats, raised shop lettering, a spring-direction sign, and a wall lamp.",
    "IMG_9979.jpeg":
      "The illuminated Japanese name Hirakata Clinic Plaza appears alone on a dark exterior wall at night.",
  };

  const researchByFilename = {
    "IMG_9132.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Nansan-dori, Namba–Nipponbashi, Osaka",
      locationStatus: "DISTRICT VERIFIED / EXACT BLOCK PENDING",
      visibleText: [
        ["なんさん通り", "Nansan-dori / Nansan Street"],
        ["難波治療院 4F", "Namba Treatment Clinic, 4th floor"],
        ["高価買取", "We buy at high prices"],
        ["車に注意", "Watch for cars"],
      ],
      context:
        "Nansan-dori is an approximately 500-meter L-shaped commercial corridor linking Namba and Nipponbashi. Its green street-name blades and old-green lamps form a stable district identity inside a dense field of vertical commercial signs.",
      caveat:
        "The street is verified from its visible blade and official district sources; the exact block and smaller storefront text remain unresolved.",
      sources: [
        ["Nansan-dori official site", "https://nansan.com/"],
        ["Official street history", "https://nansan.com/about/"],
        ["Official access information", "https://nansan.com/access/"],
      ],
    },
    "IMG_9128.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Dotonbori River, Chuo Ward, Osaka",
      locationStatus: "AREA VERIFIED / EBISUBASHI VIEWPOINT INFERRED",
      visibleText: [
        ["星乃珈琲店", "Hoshino Coffee Shop"],
        ["大阪王将", "Osaka Ohsho"],
        ["かに道楽", "Kani Doraku"],
        ["富士グループ", "Fuji Group"],
      ],
      context:
        "The frame looks along the Dotonbori waterway and Tombori Riverwalk toward dense entertainment signage and the yellow Don Quijote Ebisu Tower. Here advertising also operates as landmark, navigation, and place image.",
      caveat:
        "Dotonbori is confirmed from multiple visible landmarks. The Ebisubashi camera position is a high-confidence visual inference rather than embedded location data.",
      sources: [
        ["Official Osaka guide: Dotonbori", "https://osaka-info.jp/en/spot/dotonbori/"],
        ["Official Osaka guide: Tombori Riverwalk", "https://osaka-info.jp/en/spot/tombori-riverwalk/"],
        ["Official Osaka guide: Ebisubashi", "https://osaka-info.jp/experience/en/osaka/spot/551"],
        ["Don Quijote Ebisu Tower release", "https://www.donki.com/updata/news/171226_ngKRQ.pdf"],
      ],
    },
    "IMG_9131.jpeg": {
      status: "SOURCE-BACKED / VERY HIGH CONFIDENCE",
      location: "Kawaramachi Building, 2-6-17 Nambanaka, Naniwa Ward, Osaka",
      locationStatus: "ADDRESS VERIFIED",
      visibleText: [
        ["鳥貴族 / TORIKIZOKU", "Torikizoku"],
        ["24時間365日OPENのコワーキングスペース", "Coworking space open 24 hours, 365 days a year"],
        ["BIZcomfort なんば", "BIZcomfort Namba"],
        ["押ボタン式", "Push-button operated"],
        ["自転車を除く", "Except bicycles"],
      ],
      context:
        "Independent official listings for Torikizoku, Lawson, and BIZcomfort converge on this Namba address. Their yellow-red, blue, and green systems divide one building facade into food, convenience retail, and coworking messages.",
      caveat:
        "The address is strongly verified; faded sports-bar lettering and the exact camera direction remain unresolved.",
      sources: [
        ["Torikizoku Namba No. 2", "https://map.torikizoku.co.jp/detail/564/"],
        ["Lawson official listing", "https://crew.lawson.co.jp/jobfind-pc/job/All/5844"],
        ["BIZcomfort Namba", "https://bizcomfort.jp/osakafu/osaka/nanba.html"],
      ],
    },
    "IMG_5086.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Hankyu Higashidori Shopping Street, Umeda/Kita, Osaka",
      locationStatus: "DISTRICT VERIFIED / EXACT ENTRANCE PENDING",
      visibleText: [
        ["東通り", "Higashidori / East Street"],
        ["Merry Christmas", "Merry Christmas"],
      ],
      context:
        "Higashidori is one of Osaka Kita's principal entertainment districts. Permanent calligraphic identity marks the arcade threshold while seasonal lighting overlays a temporary message on the working public street.",
      caveat:
        "The district is verified; the exact arcade entrance and blurred interior nightlife signs are not.",
      sources: [
        ["Official Osaka guide: Hankyu Higashidori", "https://osaka-info.jp/en/spot/hankyu-higashidori-shopping-street/"],
        ["Higashidori official site", "https://www.higashidori.jp/"],
        ["Official district history", "https://www.higashidori.jp/feature/239/"],
      ],
    },
    "IMG_3708.jpeg": {
      status: "SOURCE-BACKED / STATION CONFIRMED",
      location: "Yodoyabashi Station, Osaka",
      locationStatus: "PLACE VERIFIED / OPERATOR PENDING",
      visibleText: [
        ["よどやばし", "Yodoyabashi"],
        ["Yodoyabashi", "Yodoyabashi"],
      ],
      context:
        "The compact panel pairs the hiragana pronunciation with Latin romanization, remaining legible against an unfinished surface. Osaka Metro identifies Yodoyabashi as M17; Keihan identifies a connected station as KH01.",
      caveat:
        "The crop omits the operator logo and station code. A November 2024 capture during Osaka Metro renovation is plausible but not proven.",
      sources: [
        ["Osaka Metro Yodoyabashi", "https://subway.osakametro.co.jp/en/station_guide/m/m17/index.php"],
        ["Keihan Yodoyabashi", "https://www.keihan.co.jp/traffic/station/010/info.html"],
        ["Osaka Metro renewal notice", "https://subway.osakametro.co.jp/news/news_release/20250411_station_renewal.php"],
      ],
    },
    "IMG_0756.jpeg": {
      status: "SOURCE-BACKED / VERY HIGH CONFIDENCE",
      location: "Hankyu Arashiyama Station, Kyoto",
      locationStatus: "STATION VERIFIED",
      visibleText: [
        ["阪急嵐山駅", "Hankyu Arashiyama Station"],
        ["Hankyu Arashiyama Station", "Hankyu Arashiyama Station"],
      ],
      context:
        "Hankyu Arashiyama Station is HK98, the terminus of the Hankyu Arashiyama Line and a western gateway to the Arashiyama area. Large Japanese naming leads; the smaller English line supports international navigation.",
      caveat:
        "The station is confirmed. The verified code HK98 does not appear in this crop and should not be presented as photographed text.",
      sources: [
        ["Hankyu Arashiyama Station", "https://www.hankyu.co.jp/station/arashiyama.html"],
        ["Hankyu station guide", "https://www.hankyu.co.jp/global/common/pdf/station_guide/arashiyama.pdf"],
        ["Kyoto official access guide", "https://kyoto.travel/en/getting-around/comfortable-access-to-saga-arashiyama/"],
      ],
    },
    "IMG_4687.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Dotonboribashi-kita-zume, Chuo Ward, Osaka",
      locationStatus: "INTERSECTION VERIFIED",
      visibleText: [
        ["道頓堀橋北詰", "North approach to Dotonbori Bridge"],
        ["歩行者 自転車専用", "Pedestrians and bicycles only"],
        ["あんしん歩行エリア", "Safe walking area"],
        ["歩行者に注意", "Watch for pedestrians"],
      ],
      context:
        "The municipal intersection sign fixes this view at the north approach to Dotonbori Bridge. Standard bilingual wayfinding shares the frame with Don Quijote's Donpen mascot, large retail lettering, and dense illuminated advertising along Midosuji.",
      caveat:
        "The intersection and adjacent Don Quijote Dotonbori Midosuji store are verified; the exact camera bearing was not established.",
      sources: [
        ["Osaka City: Dotonbori Bridge", "https://www.city.osaka.lg.jp/kensetsu/page/0000493973.html"],
        ["Official Osaka visitor listing", "https://osaka-info.jp/en/spot/tourist-information-donki-midosuji/"],
        ["Don Quijote store release", "https://www.donki.com/updata/news/150608_3PP1y.pdf"],
        ["Official Donpen profile", "https://www.donki.com/official-character/"],
      ],
    },
    "IMG_9535.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Kawakami Shoten Main Store, Arima Onsen, Kobe",
      locationStatus: "SHOP AND ADDRESS VERIFIED",
      visibleText: [
        ["郵便 / POST / JP 日本郵便", "Mail / Post / Japan Post"],
        ["松茸昆布", "Matsutake mushroom and kombu"],
        ["佃煮元祖 / 川上商店", "Originator of tsukudani / Kawakami Shoten"],
        ["天神泉源 / これより100M", "Tenjin spring / 100 meters from here"],
      ],
      context:
        "Kawakami Shoten identifies this Arima main store and its red post box as a landmark. The shop traces its history to 1559 and specializes in matsutake-kombu and sansho tsukudani. The box matches Japan Post's No. 1 round type, a design introduced in 1949.",
      caveat:
        "The post-box type is strongly matched, but its maker plate and manufacture year are not visible; 1949 describes the design's introduction, not this box's date.",
      sources: [
        ["Kawakami Shoten: stores", "https://kawakami-shouten.co.jp/shop.html"],
        ["Kawakami Shoten: history", "https://kawakami-shouten.co.jp/about.html"],
        ["Postal Museum: post-box history", "https://www.postalmuseum.jp/column/transition/post_10.html"],
        ["Japan Post: No. 1 round-box specification", "https://www.post.japanpost.jp/notification/pressrelease/2014/08_tokai/0619_01_02.pdf"],
      ],
    },
    "IMG_9224.jpeg": {
      status: "SOURCE-BACKED / OBJECT VERIFIED",
      location: "Venue unknown",
      locationStatus: "MODEL FAMILY VERIFIED / LOCATION PENDING",
      visibleText: [
        ["ただいまの金額 円", "Current amount: yen"],
        ["残り時間（約）分", "Approximate time remaining: minutes"],
        ["洗い ▶ すすぎ ▶ 脱水", "Wash → rinse → spin"],
        ["ふたロック解除（一時停止）", "Release lid lock (pause)"],
      ],
      context:
        "The panel matches AQUA's 5 kg MCW-C50/MCW-C50A commercial coin-washer family. Payment, time, cycle stage, lid safety, and a tub-rinse control are compressed into a dense shared-use interface.",
      caveat:
        "No venue name or address appears. The exact C50 versus C50A variant, configured price, and fine-print instructions remain unresolved.",
      sources: [
        ["AQUA MCW-C50A", "https://aqua-biz.net/coinlaundry_product/883/"],
        ["AQUA MCW-C50", "https://aqua-has.com/biz/coinlaundry/product/small-laundry/mcw-c50/"],
        ["Official MCW-C50A manual", "https://aqua-has.com/wp-content/uploads/2021/10/torisetsu_43520190611185727.pdf"],
        ["Official MCW-C50 manual", "https://aqua-has.com/wp-content/uploads/2021/10/torisetsu_27920160526184416.pdf"],
      ],
    },
    "IMG_0048.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Ippei Chaya, Miyagawasuji, Higashiyama Ward, Kyoto",
      locationStatus: "RESTAURANT AND ADDRESS VERIFIED",
      visibleText: [
        ["一平茶屋", "Ippei Chaya"],
        ["旅館", "Ryokan / inn"],
        ["No.109 / 京都市", "No. 109 / Kyoto City"],
      ],
      context:
        "Ippei Chaya's official site describes a Kyoto-cuisine restaurant continuing from the Taisho era and known for kabura-mushi, steamed turnip. Brush lettering, timber lattice, ochre plaster, and an old numbered plaque layer handmade identity with institutional marking.",
      caveat:
        "The timber phrase is cropped. Its verified full wording comes from a proprietor interview; the purpose and current status of the No. 109 plaque were not established.",
      sources: [
        ["Ippei Chaya official site", "https://www.eonet.ne.jp/~ippeizyaya/"],
        ["Proprietor interview on the facade sign", "https://www.kateigaho.com/food/rensai/41629/page2"],
      ],
    },
    "IMG_0352.jpeg": {
      status: "SOURCE-BACKED / MEDIUM-HIGH CONFIDENCE",
      location: "Probably Hosoji Inbanten, Owari-cho, Kanazawa",
      locationStatus: "VISUAL MATCH / SHOP NAME NOT IN FRAME",
      visibleText: [
        ["正規材料使用製品証明書", "Certificate for a product made with authorized material"],
      ],
      context:
        "An album of red seal impressions turns names and phrases into compact emblems above polished seal stock and brocade cases. Local records describe Hosoji as a seal and rakkan shop founded in 1588; interior reference photographs closely match this display.",
      caveat:
        "The shop name is absent from the frame, so the identification remains probable. Individual seal readings, exact materials, prices, and which item the certificate applies to are unresolved.",
      sources: [
        ["Owaricho merchant association", "https://www.owaricho.or.jp/shop/113/"],
        ["Kanazawa Machinavi listing and interiors", "https://kanazawa-machinavi.com/detail/shop.php?shop=353"],
        ["Environment Ministry: ivory certification", "https://www.env.go.jp/nature/kisho/kisei/species/trade/ivory/"],
        ["All Japan Seal Industry Association", "https://www.inshou.or.jp/inshou/info/index.html"],
      ],
    },
    "IMG_3578.jpeg": {
      status: "SOURCE-BACKED / ACTIVITY VERIFIED",
      location: "Private or domestic calligraphy setting; city unknown",
      locationStatus: "ACTIVITY VERIFIED / VENUE PENDING",
      visibleText: [
        ["茶", "Tea"],
        ["TAM… / タンパ", "TAM… / Tampa"],
        ["がもう", "Gamou / Gamō; likely a name or place reading"],
      ],
      context:
        "Companion photographs from the same timestamped group show a participatory calligraphy activity. Latin letters, katakana, hiragana, and kanji share thin practice sheets, making transliteration and brush pressure part of the visible lesson.",
      caveat:
        "The venue, instructor, city, remaining sheet readings, and referent of がもう are unknown. The paper is described only as hanshi-like practice paper.",
      sources: [
        ["Agency for Cultural Affairs: shodo", "https://www.bunka.go.jp/prmagazine/rensai/news/news_004.html"],
        ["Japan Foundation calligraphy activity", "https://www.erin.jpf.go.jp/en/lesson/05/let-us-try/"],
        ["JETRO usage of タンパ (Tampa)", "https://www.jetro.go.jp/ext_images/agriportal/platform/us/2025/pf_fl_202510.pdf"],
      ],
    },
    "IMG_9119.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Jyanbo Sohonten, Naniwa Ward Office branch, Osaka",
      locationStatus: "CHAIN VERIFIED / EXACT BRANCH MEDIUM-HIGH",
      visibleText: [
        ["たこ焼 / お好み焼 / 焼そば", "Takoyaki / okonomiyaki / yakisoba"],
        ["ふわとろ チーズたこ焼", "Soft, creamy cheese takoyaki"],
        ["ねぎマヨたこ焼", "Green-onion mayonnaise takoyaki"],
        ["卵と山芋たっぷり、ふんわり食感", "Plenty of egg and yam, with a fluffy texture"],
      ],
      context:
        "The yellow-red identity, menu language, prices, packaging, and open griddle match Jyanbo Sohonten, whose official menu centers takoyaki, okonomiyaki, and thick-noodle yakisoba. The brand's official directory lists a takeout branch at 3-15-9 Nambanaka near the other same-day Namba frames.",
      caveat:
        "The brand is strongly identified, but the branch name is not readable in this crop. A recognizable customer and workers remain subject to consent and publication review.",
      sources: [
        ["Jyanbo Sohonten official menu", "https://www.takoyaki.co.jp/menu/"],
        ["Jyanbo Sohonten official store directory", "https://www.takoyaki.co.jp/shop/"],
        ["Branch official account", "https://page.line.me/xat.0000159122.l2d"],
      ],
    },
    "IMG_9324.jpeg": {
      status: "SOURCE-BACKED / VERY HIGH CONFIDENCE",
      location: "Minatogawa Shrine, Chuo Ward, Kobe",
      locationStatus: "EVENT AND LOCATION VERIFIED",
      visibleText: [
        ["夏まつり", "Summer festival"],
        ["献燈祭", "Lantern-offering festival"],
        ["菊水天神祭", "Kikusui Tenjin Festival"],
        ["献燈", "Dedicated lantern / lantern offering"],
      ],
      context:
        "Minatogawa Shrine combines its lantern-offering rites and the Kikusui Tenjin Festival as a summer festival held August 22–26. The shrine says more than 2,000 lanterns create a prayer space across the grounds; this photograph's August 26 camera date falls on the final day.",
      caveat:
        "The event and shrine are verified from the photographed wording and date. Individual drawings, dedications, and makers are not identified.",
      sources: [
        ["Minatogawa Shrine: summer festival", "https://www.minatogawajinja.or.jp/event/7742/"],
        ["Minatogawa Shrine: August observances", "https://www.minatogawajinja.or.jp/events/aug/"],
        ["Official Kobe tourism listing", "https://www.feel-kobe.jp/event/37386/"],
      ],
    },
    "2DD9EEEA-74C1-48D6-B821-7D817466DE3F.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Sasaki Chikuhō Shorō, Teramachi, Nakagyo Ward, Kyoto",
      locationStatus: "FACADE AND INVENTORY MATCH / NAME OUTSIDE CROP",
      visibleText: [
        ["茶道辞典", "Dictionary of the tea ceremony"],
        ["京洛民家集", "Collection of Kyoto vernacular houses"],
        ["景年花鳥画譜", "Keinen album of birds and flowers"],
        ["光悦と宗達", "Kōetsu and Sōtatsu"],
      ],
      context:
        "The open timber frontage, exterior stacks, and specialized inventory match Sasaki Chikuhō Shorō opposite Honnoji. The Antiquarian Booksellers Association lists Japanese-bound books, ukiyo-e, and Chinese books among its specialties; Kyoto City records the present reconstructed building as dating to 1866.",
      caveat:
        "No shop sign appears in this close crop, so the identification depends on facade and inventory matching with an associated same-scene photograph. Individual editions and ownership histories remain unresolved.",
      sources: [
        ["Antiquarian Booksellers Association listing", "https://abaj.gr.jp/shop_info.php?shopid=41"],
        ["Kyoto City historic-landscape record", "https://www.city.kyoto.lg.jp/tokei/cmsfiles/contents/0000282/282388/07-02-04.pdf"],
        ["Kyoto-kan shop profile", "https://www.kyotokan.jp/read/books-002/"],
      ],
    },
    "IMG_0839.jpeg": {
      status: "SOURCE-BACKED / VERY HIGH CONFIDENCE",
      location: "Kindai University Academic Theater, NOAH33, Higashiosaka",
      locationStatus: "LIBRARY AND THEME VERIFIED",
      visibleText: [
        ["孤独なボウリング", "Bowling Alone"],
        ["米国コミュニティの崩壊と再生", "The collapse and revival of American community"],
        ["KEY BOOK", "Key book"],
        ["地域で生きる", "Living in the community / locally"],
      ],
      context:
        "NOAH33 is the first floor of Kindai University's BIBLIOTHEATER and organizes books through an interdisciplinary index. Its visible Chapter 18 is 'Life and Community,' consistent with the community-focused titles in the photograph, including the Japanese translation of Robert D. Putnam's Bowling Alone.",
      caveat:
        "The exact sub-shelf and the book being held are not established. The recognizable reader requires consent review before broader publication, and visible covers require rights review.",
      sources: [
        ["Kindai BIBLIOTHEATER guide", "https://act.kindai.ac.jp/biblio-theater.html"],
        ["Kindai NOAH18 theme page", "https://act.kindai.ac.jp/kindai_index/noah18/3.html"],
        ["Kindai Academic Theater overview", "https://act.kindai.ac.jp/about.html"],
        ["Kashiwa Shobo: Bowling Alone", "https://www.kashiwashobo.co.jp/book/4760129030"],
      ],
    },
    "IMG_1776.jpeg": {
      status: "SOURCE-BACKED / VERY HIGH CONFIDENCE",
      location: "Dr. Hiroyuki Hayakawa's Internal Medicine Clinic, Kanazawa",
      locationStatus: "CLINIC AND ADDRESS VERIFIED",
      visibleText: [
        ["早川…内科", "Hayakawa … internal medicine; partially cropped"],
        ["Dr. Hayakawa's Family Clinic", "Dr. Hayakawa's Family Clinic"],
        ["General Practitioner", "General practitioner"],
      ],
      context:
        "The bilingual wall sign matches Dr. Hiroyuki Hayakawa's clinic at 2-4 Kamikakinokibatake, Kanazawa. Its official site describes an internal-medicine practice focused on lifestyle-related conditions and able to provide consultations in English.",
      caveat:
        "The Japanese clinic name is partly outside the crop. The walking figure is recognizable and remains subject to consent and publication review.",
      sources: [
        ["Dr. Hayakawa's official clinic site", "https://www.dr-hayakawa.com/"],
        ["Kanazawa multilingual medical listing", "https://digilib.city.kanazawa.ishikawa.jp/preview/pdf/EiOAMwAAA"],
      ],
    },
    "IMG_9979.jpeg": {
      status: "SOURCE-BACKED / HIGH CONFIDENCE",
      location: "Hirakata Clinic Plaza, Nakamiya Kitamachi, Hirakata, Osaka",
      locationStatus: "BUILDING NAME AND ADDRESS VERIFIED",
      visibleText: [
        ["枚方クリニックプラザ", "Hirakata Clinic Plaza"],
      ],
      context:
        "The illuminated name identifies a medical-clinic building at 1-15 Nakamiya Kitamachi, Hirakata. Public medical and clinic records independently use the same facility name and address for practices inside the building.",
      caveat:
        "The night frame shows only the building name. Individual tenants, their 2024 occupancy, and the exact camera position are not established by the photograph.",
      sources: [
        ["Clinic Fusa official access page", "https://skinclinic-husa.com/"],
        ["Nakase Children's Clinic", "https://nakase-kodomo.com/"],
        ["Sakura-no-Oka Family Clinic", "https://sakuranooka-cl.com/"],
      ],
    },
  };

  function photoRecord(filename, groupKey, groupLabel) {
    const source = manifestByFilename.get(filename);
    if (!source) return null;
    const thumbnail = source.variants["900"];
    const feature = source.variants["1800"] || thumbnail;
    const needsConsent = peopleReviewFiles.has(filename);
    const needsRightsReview = thirdPartyReviewFiles.has(filename);
    const hasDescription = Boolean(descriptions[filename]);
    const research = researchByFilename[filename] || null;

    return {
      id: `jp-${source.slug}`,
      filename,
      slug: source.slug,
      webAsset: feature.asset,
      thumbnailAsset: thumbnail.asset,
      thumbnailWidth: thumbnail.width,
      thumbnailHeight: thumbnail.height,
      srcset: source.variants["1800"]
        ? `${thumbnail.asset} ${thumbnail.width}w, ${feature.asset} ${feature.width}w`
        : `${thumbnail.asset} ${thumbnail.width}w`,
      width: feature.width,
      height: feature.height,
      originalWidth: source.width,
      originalHeight: source.height,
      orientation: source.orientation,
      date: source.captureDate,
      dateStatus: source.captureDate ? "CAMERA METADATA" : "DATE TO VERIFY",
      confirmedLocation: research?.location || null,
      locationStatus: research?.locationStatus || "LOCATION TO VERIFY",
      categories: [groupLabel],
      indexCategory: groupKey,
      visibleScripts: null,
      material: null,
      physicalScale: null,
      peoplePresent: needsConsent ? "PEOPLE VISIBLE / REVIEW PENDING" : null,
      consentStatus: needsConsent ? "CONSENT CHECK" : "PUBLICATION REVIEW",
      rightsStatus: needsRightsReview ? "RIGHTS / CONTEXT REVIEW" : "RIGHTS TO CONFIRM",
      altText: descriptions[filename] || "",
      altTextStatus: hasDescription ? "WRITTEN FROM VISIBLE EVIDENCE" : "ALT TEXT PENDING",
      formalObservations: [],
      personalNote: null,
      personalNoteStatus: "PERSONAL OBSERVATION",
      featured: featuredFiles.has(filename),
      research,
    };
  }

  const photos = Object.entries(groups).flatMap(([groupKey, group]) =>
    group.files.map((filename) => photoRecord(filename, groupKey, group.label)).filter(Boolean),
  );

  const regions = [
    {
      id: "region-01",
      index: "01",
      title: "Raised characters and POST on the circular door",
      form: {
        status: "VISIBLE EVIDENCE",
        items: [
          "Raised pale characters and the Latin word POST share the center of a circular access door.",
          "The letters follow two horizontal lines and contrast strongly with the red painted metal.",
          "Concentric rims contain the lettering and separate it from the cylindrical body.",
        ],
      },
      transcript: {
        status: "VISIBLE TEXT / SOURCE-CHECKED",
        text: "郵便 (yūbin) appears above the Latin word POST in raised lettering.",
      },
      translation: {
        status: "TRANSLATION CHECKED",
        text: "郵便 means mail or postal service; POST repeats the function in English.",
      },
      context: {
        status: "SOURCE-BACKED CONTEXT",
        text: "The box matches Japan Post's No. 1 round type, a design introduced in 1949. Kawakami Shoten identifies this red post box as a landmark outside its Arima main store; this individual box's manufacture date is not visible.",
        personalStatus: "PERSONAL OBSERVATION",
        personalText: "Prompt: What did the familiar Latin word make legible before the surrounding text was understood?",
      },
    },
    {
      id: "region-02",
      index: "02",
      title: "Modern postal label on weathered metal",
      form: {
        status: "VISIBLE EVIDENCE",
        items: [
          "A rectangular red-and-white label sits below the older raised lettering.",
          "A compact JP mark, Japanese text, and a small Latin word are organized inside separate blocks.",
          "The clean printed label contrasts with scratches, fading, and chips in the painted surface.",
        ],
      },
      transcript: {
        status: "VISIBLE TEXT / SOURCE-CHECKED",
        text: "JP 日本郵便 is printed on the modern label beneath the raised lettering.",
      },
      translation: {
        status: "TRANSLATION CHECKED",
        text: "日本郵便 means Japan Post, the current postal operator.",
      },
      context: {
        status: "SOURCE-BACKED CONTEXT",
        text: "The newer operator label overlays a standardized contemporary identity on an older round-box form. Chipped paint keeps both maintenance and continued use visible.",
        personalStatus: "PERSONAL OBSERVATION",
        personalText: "Prompt: How did the new printed system change the way Carter read the older object?",
      },
    },
    {
      id: "region-03",
      index: "03",
      title: "Surrounding storefront signs and material layers",
      form: {
        status: "VISIBLE EVIDENCE",
        items: [
          "Large raised characters span the timber facade above the post box.",
          "A wall lamp, bamboo slats, smaller directional text, plants, and utility fixtures divide the background into layers.",
          "Warm wood, pale bamboo, red metal, gray pavement, and green plants create distinct material zones.",
        ],
      },
      transcript: {
        status: "VISIBLE TEXT / SOURCE-CHECKED",
        text: "The facade includes 松茸昆布, 佃煮元祖, and 川上商店. A directional board points toward 天神泉源 100 meters away.",
      },
      translation: {
        status: "TRANSLATION CHECKED",
        text: "The signs identify matsutake mushroom and kombu, the shop's claim as an originator of tsukudani, Kawakami Shoten, and the nearby Tenjin spring.",
      },
      context: {
        status: "SOURCE-BACKED CONTEXT",
        text: "Kawakami Shoten traces its business to 1559 and specializes in matsutake-kombu and sansho tsukudani. Timber, bamboo, raised shop lettering, postal red, and a local spring direction coexist at one street corner.",
        personalStatus: "PERSONAL OBSERVATION",
        personalText: "Prompt: Which layer felt most authoritative before Carter knew what any of it said?",
      },
    },
  ];

  window.SIGNAL_FIELD_DATA = { photos, regions, groups };
})();
