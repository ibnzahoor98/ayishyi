/* Ayishyi preview data.
 * Restaurant names come from public Riyadh food round-ups (Arab News, What's On Saudi Arabia, Time Out Riyadh,
 * Sabq, Scene Now, List Mag, 2025-2026). Check every name, Arabic spelling and branch before launch.
 * Photos are Wikimedia Commons stand-ins, NOT the restaurants' own dishes.
 * Prices and calories are rough estimates for a typical serving and are labelled "est." in the UI.
 * Replace each entry with the restaurant's real menu item, photo, price and branch once they claim their listing. */
window.NAFSI_CONFIG = {
  // Paste a form endpoint (Formspree, Firebase function, Google Apps Script...) to make the forms send.
  formEndpoint: "",
  contactEmail: "hello@ayishyi.com", // placeholder: change before launch
  freeSpots: 100,
  monthlyFee: 5
};

/* protein: chicken | beef | lamb | veg | sweet */
window.NAFSI_DISHES = [
  /* ---- shawarma ---- */
  { id: "mama-noura-chicken", cat: "shawarma", img: "/img/wrap-handmade.jpg",
    dish: { en: "Chicken shawarma sandwich", ar: "ساندويتش شاورما دجاج" }, rest: { en: "Mama Noura", ar: "ماما نورة" },
    area: { en: "Several branches", ar: "عدة فروع" }, protein: "chicken", price: [8, 12], kcal: 480,
    inside: { en: "Chicken, garlic toum, pickles, fries, Arabic bread", ar: "دجاج، ثوم، مخلل، بطاطس، خبز عربي" } },
  { id: "shawarmer-saj", cat: "shawarma", img: "/img/wrap-lavash.jpg",
    dish: { en: "Chicken saj wrap", ar: "شاورما دجاج صاج" }, rest: { en: "Shawarmer", ar: "شاورمر" },
    area: { en: "Several branches", ar: "عدة فروع" }, protein: "chicken", price: [12, 18], kcal: 560,
    inside: { en: "Chicken, toum, pickles, saj bread toasted on the dome", ar: "دجاج، ثوم، مخلل، خبز صاج محمّص" } },
  { id: "shawarma-house-plate", cat: "shawarma", img: "/img/plate-variant.jpg",
    dish: { en: "Arabic shawarma plate", ar: "صحن شاورما عربي" }, rest: { en: "Shawarma House", ar: "شاورما هاوس" },
    area: { en: "Several branches", ar: "عدة فروع" }, protein: "chicken", price: [24, 34], kcal: 950,
    inside: { en: "Cut wrap, fries, toum, cheese sauce, pickles", ar: "شاورما مقطّعة، بطاطس، ثوم، صوص جبن، مخلل" } },
  { id: "shakir-beef", cat: "shawarma", img: "/img/siria.jpg",
    dish: { en: "Beef shawarma sandwich", ar: "ساندويتش شاورما لحم" }, rest: { en: "Shawarma Shakir", ar: "شاورما شاكر" },
    area: { en: "Al Malaz", ar: "الملز" }, protein: "beef", price: [5, 8], kcal: 520,
    inside: { en: "Beef, tahini, onion, parsley, tomato", ar: "لحم، طحينة، بصل، بقدونس، طماطم" } },
  { id: "tayibat-sarookh", cat: "shawarma", img: "/img/falafel-wrap.jpg",
    dish: { en: "Sarookh chicken wrap", ar: "صاروخ شاورما دجاج" }, rest: { en: "Tayibat Almadina", ar: "طيبات المدينة" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "chicken", price: [14, 20], kcal: 620,
    inside: { en: "A long, lightly toasted wrap with chicken, toum and pickles", ar: "لفة طويلة محمّصة خفيف، دجاج، ثوم ومخلل" } },
  { id: "habteen-loaded", cat: "shawarma", img: "/img/loaded.jpg",
    dish: { en: "Loaded cheese shawarma", ar: "شاورما محمّلة بالجبن" }, rest: { en: "Habteen Shawarma", ar: "حبتين شاورما" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "chicken", price: [18, 26], kcal: 880,
    inside: { en: "Chicken, melted cheese, garlic sauce, chilli, bread", ar: "دجاج، جبن ذايب، صوص ثوم، شطة، خبز" } },
  { id: "classic-platter", cat: "shawarma", img: "/img/platter.jpg",
    dish: { en: "Chicken shawarma platter", ar: "طبق شاورما دجاج" }, rest: { en: "Shawarma Classic", ar: "شاورما كلاسيك" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "chicken", price: [22, 30], kcal: 820,
    inside: { en: "Sliced chicken, rice, salad, toum, bread", ar: "دجاج مشرّح، رز، سلطة، ثوم، خبز" } },
  { id: "shaziz-beef-rice", cat: "shawarma", img: "/img/beef-rice.jpg",
    dish: { en: "Beef shawarma with rice", ar: "شاورما لحم مع رز" }, rest: { en: "Shaziz Shawarma", ar: "شاورما شازيز" },
    area: { en: "Mateen Center", ar: "متين سنتر" }, protein: "beef", price: [24, 32], kcal: 900,
    inside: { en: "Beef, spiced rice, tahini, salad", ar: "لحم، رز بهارات، طحينة، سلطة" } },

  /* ---- burger ---- */
  { id: "section-b-smash", cat: "burger", img: "/img/burger-smash.jpg",
    dish: { en: "Smash beef burger", ar: "برجر لحم سماش" }, rest: { en: "Section-B", ar: "سكشن بي" },
    area: { en: "Hittin", ar: "حطين" }, protein: "beef", price: [30, 42], kcal: 760,
    inside: { en: "Two thin smashed patties, cheese, pickles, house sauce, soft bun", ar: "قطعتين لحم رقيقة، جبن، مخلل، صوص خاص، خبز طري" } },
  { id: "marble-cheese", cat: "burger", img: "/img/burger-cheese.jpg",
    dish: { en: "Cheeseburger", ar: "تشيز برجر" }, rest: { en: "Marble", ar: "ماربل" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "beef", price: [45, 65], kcal: 820,
    inside: { en: "Beef patty, cheddar, lettuce, tomato, onion", ar: "لحم، شيدر، خس، طماطم، بصل" } },
  { id: "california-double", cat: "burger", img: "/img/burger-double.jpg",
    dish: { en: "Double burger with fries", ar: "دبل برجر مع بطاطس" }, rest: { en: "California Burger", ar: "كاليفورنيا برجر" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "beef", price: [35, 48], kcal: 1150,
    inside: { en: "Two patties, cheese, sauce, fries on the side", ar: "قطعتين لحم، جبن، صوص، ومعه بطاطس" } },

  /* ---- broast ---- */
  { id: "albaik-broast", cat: "broast", img: "/img/broast.jpg",
    dish: { en: "Broast chicken meal", ar: "وجبة بروست دجاج" }, rest: { en: "AlBaik", ar: "البيك" },
    area: { en: "Several branches", ar: "عدة فروع" }, protein: "chicken", price: [17, 24], kcal: 1050,
    inside: { en: "Crispy broast pieces, fries, garlic sauce, bun", ar: "قطع بروست مقرمشة، بطاطس، ثومية، خبز" } },

  /* ---- mandi & kabsa ---- */
  { id: "romansiah-mandi", cat: "mandi", img: "/img/mandi.jpg",
    dish: { en: "Chicken mandi", ar: "مندي دجاج" }, rest: { en: "Al Romansiah", ar: "الرومانسية" },
    area: { en: "Several branches", ar: "عدة فروع" }, protein: "chicken", price: [28, 40], kcal: 1100,
    inside: { en: "Slow-cooked chicken on spiced mandi rice, salad, daqoos", ar: "دجاج مطهو على رز مندي بالبهارات، سلطة، دقوس" } },
  { id: "najd-village-kabsa", cat: "mandi", img: "/img/kabsa.jpg",
    dish: { en: "Chicken kabsa", ar: "كبسة دجاج" }, rest: { en: "Najd Village", ar: "قرية نجد" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "chicken", price: [45, 65], kcal: 1200,
    inside: { en: "Chicken on kabsa rice with nuts and raisins, tomato sauce", ar: "دجاج على رز كبسة مع مكسرات وزبيب، صلصة طماطم" } },

  /* ---- falafel & ful ---- */
  { id: "gad-falafel", cat: "falafel", img: "/img/falafel-samun.jpg",
    dish: { en: "Falafel sandwich", ar: "ساندويتش فلافل" }, rest: { en: "Gad", ar: "جاد" },
    area: { en: "Olaya", ar: "العليا" }, protein: "veg", price: [5, 9], kcal: 430,
    inside: { en: "Taameya, tahini, salad, pickles in bread", ar: "طعمية، طحينة، سلطة، مخلل في خبز" } },
  { id: "zooba-ful", cat: "falafel", img: "/img/ful.jpg",
    dish: { en: "Alexandrian ful", ar: "فول إسكندراني" }, rest: { en: "Zooba", ar: "زوبا" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "veg", price: [18, 26], kcal: 520,
    inside: { en: "Fava beans, tomato, pepper, onion, cumin, bread", ar: "فول، طماطم، فلفل، بصل، كمون، خبز" } },

  /* ---- kunafa & sweets ---- */
  { id: "golden-kunafa", cat: "kunafa", img: "/img/kunafa.jpg",
    dish: { en: "Cheese kunafa", ar: "كنافة بالجبن" }, rest: { en: "Golden Kunafa", ar: "جولدن كنافة" },
    area: { en: "Dhahrat Laban", ar: "ظهرة لبن" }, protein: "sweet", price: [12, 20], kcal: 540,
    inside: { en: "Crisp kataifi, stretchy cheese, sugar syrup, pistachio", ar: "كنافة مقرمشة، جبن مطاطي، قطر، فستق" } },
  { id: "kunafa-raed", cat: "kunafa", img: "/img/kunafa-2.jpg",
    dish: { en: "Soft kunafa plate", ar: "صحن كنافة ناعمة" }, rest: { en: "Kunafa Raed", ar: "كنافة رائد" },
    area: { en: "Riyadh", ar: "الرياض" }, protein: "sweet", price: [14, 22], kcal: 600,
    inside: { en: "Fine semolina crust, cheese, syrup", ar: "عجينة ناعمة، جبن، قطر" } }
];

/* Search categories. "anything" mixes every dish for people who don't know what they want yet. */
window.NAFSI_CATEGORIES = [
  { id: "anything", en: "Anything", ar: "أي شي", live: true, words: ["anything", "any", "surprise", "hungry", "food", "أي شي", "اي شي", "جوعان", "أكل", "اكل"] },
  { id: "shawarma", en: "Shawarma", ar: "شاورما", live: true, words: ["shawarma", "shawerma", "shwarma", "شاورما", "شاورمه", "شورما"] },
  { id: "burger", en: "Burger", ar: "برجر", live: true, words: ["burger", "burgers", "برجر", "برقر", "همبرجر"] },
  { id: "broast", en: "Broast", ar: "بروست", live: true, words: ["broast", "fried chicken", "بروست", "بروستد"] },
  { id: "mandi", en: "Mandi & kabsa", ar: "مندي وكبسة", live: true, words: ["mandi", "kabsa", "rice", "مندي", "كبسة", "كبسه", "رز"] },
  { id: "grills", en: "Grills", ar: "مشاوي", live: true, words: ["grill", "grills", "kebab", "kabab", "tawook", "taouk", "kofta", "مشاوي", "كباب", "طاووق", "كفتة", "شيش"] },
  { id: "biryani", en: "Biryani & Indian", ar: "برياني وهندي", live: true, words: ["biryani", "biriyani", "indian", "tikka", "برياني", "هندي", "تكا"] },
  { id: "pizza", en: "Pizza & pasta", ar: "بيتزا وباستا", live: true, words: ["pizza", "pasta", "spaghetti", "italian", "بيتزا", "باستا", "مكرونة", "سباغيتي"] },
  { id: "sushi", en: "Sushi", ar: "سوشي", live: true, words: ["sushi", "nigiri", "maki", "japanese", "سوشي", "ياباني"] },
  { id: "falafel", en: "Falafel & ful", ar: "فلافل وفول", live: true, words: ["falafel", "ful", "foul", "taameya", "breakfast", "فلافل", "طعمية", "فول", "فطور"] },
  { id: "kunafa", en: "Sweets", ar: "حلا", live: true, words: ["kunafa", "knafeh", "kunafeh", "dessert", "sweet", "sweets", "luqaimat", "كنافة", "كنافه", "حلا", "حلى", "لقيمات"] }
];

/* ---------------------------------------------------------------------------------------------
 * SAMPLE DISHES (dummy data for the preview). The restaurants below are FICTIONAL names made up
 * for testing the layout, and every card says "Sample". Delete this block once real menus arrive.
 * Row: [category, protein, photo, dish EN, dish AR, restaurant EN, restaurant AR, min SAR, max SAR, kcal, inside EN, inside AR]
 * ------------------------------------------------------------------------------------------- */
(function () {
  const AREAS = [["Olaya", "العليا"], ["Al Malaz", "الملز"], ["Al Yasmin", "الياسمين"], ["Hittin", "حطين"], ["Al Nakheel", "النخيل"], ["Al Sulimaniyah", "السليمانية"], ["Al Rawdah", "الروضة"], ["Al Narjis", "النرجس"], ["Al Murabba", "المربع"], ["Al Wurud", "الورود"], ["Al Aqiq", "العقيق"], ["Al Sahafah", "الصحافة"]];
  const S = [
    ["shawarma","chicken","wrap-lavash","Spicy chicken shawarma","شاورما دجاج حارة","Saj Corner","زاوية الصاج",9,13,510,"Chicken, chilli toum, pickles, fries","دجاج، ثوم حار، مخلل، بطاطس"],
    ["shawarma","beef","siria","Beef shawarma in samoon","شاورما لحم صامولي","Samoon Street","شارع الصامولي",10,15,590,"Beef, tahini, onion, parsley, soft samoon","لحم، طحينة، بصل، بقدونس، صامولي طري"],
    ["shawarma","chicken","plate-variant","Shawarma fries box","بوكس بطاطس شاورما","Toum Box","توم بوكس",16,22,870,"Fries, chicken shawarma, cheese, garlic sauce","بطاطس، شاورما دجاج، جبن، صوص ثوم"],
    ["shawarma","chicken","wrap-handmade","Mini shawarma (6 pieces)","ميني شاورما ٦ حبات","Lugma Grill","لقمة جريل",18,24,690,"Six small wraps, toum, pickles","٦ لفات صغيرة، ثوم، مخلل"],
    ["shawarma","beef","beef-rice","Beef shawarma rice bowl","بول رز شاورما لحم","Najdi Spit","سيخ نجدي",22,30,840,"Beef, saffron rice, tahini, salad","لحم، رز زعفران، طحينة، سلطة"],
    ["burger","beef","burger-smash","Truffle smash burger","برجر سماش بالترافل","Ember Buns","إمبر بنز",36,46,880,"Smashed beef, truffle mayo, cheese, brioche","لحم سماش، مايونيز ترافل، جبن، خبز بريوش"],
    ["burger","chicken","burger-cheese","Crispy chicken burger","برجر دجاج مقرمش","Cluck & Co","كلك آند كو",24,32,740,"Fried chicken, slaw, pickles, spicy mayo","دجاج مقلي، كول سلو، مخلل، مايونيز حار"],
    ["burger","beef","burger-double","Double cheese with fries","دبل تشيز مع بطاطس","Patty Lab","باتي لاب",38,50,1180,"Two patties, double cheese, fries","قطعتين لحم، جبن دبل، بطاطس"],
    ["burger","beef","burger-cheese","Mushroom swiss burger","برجر مشروم وسويس","Bun Republic","بن ريبابلك",34,44,820,"Beef, mushrooms, swiss cheese, garlic aioli","لحم، مشروم، جبن سويسري، أيولي ثوم"],
    ["burger","veg","burger-smash","Plant-based burger","برجر نباتي","Green Bun","قرين بن",32,40,610,"Plant patty, lettuce, tomato, vegan sauce","قطعة نباتية، خس، طماطم، صوص نباتي"],
    ["burger","beef","burger-double","Kids burger meal","وجبة برجر أطفال","Patty Lab","باتي لاب",19,25,560,"Small beef burger, fries, juice","برجر لحم صغير، بطاطس، عصير"],
    ["broast","chicken","broast","Spicy broast 8 pieces","بروست حار ٨ قطع","Crunch House","كرنش هاوس",38,48,1900,"Eight spicy pieces, fries, garlic, buns","٨ قطع حارة، بطاطس، ثومية، خبز"],
    ["broast","chicken","broast","Broast strips meal","وجبة ستربس بروست","Golden Crumb","القرمشة الذهبية",22,28,980,"Chicken strips, fries, two sauces","ستربس دجاج، بطاطس، صوصين"],
    ["broast","chicken","broast","Broast sandwich","ساندويتش بروست","Crunch House","كرنش هاوس",12,16,620,"Fried fillet, lettuce, garlic sauce, bun","فيليه مقلي، خس، ثومية، خبز"],
    ["broast","chicken","broast","Family broast bucket","سطل بروست عائلي","Golden Crumb","القرمشة الذهبية",75,95,4200,"Sixteen pieces, large fries, coleslaw","١٦ قطعة، بطاطس كبير، كول سلو"],
    ["mandi","lamb","mandi","Lamb mandi","مندي لحم","Hadramout Fire","نار حضرموت",55,75,1450,"Slow-cooked lamb, mandi rice, daqoos","لحم مطهو على مهل، رز مندي، دقوس"],
    ["mandi","chicken","kabsa","Chicken madfoon","مدفون دجاج","Tannour Najd","تنور نجد",30,40,1150,"Buried-oven chicken, spiced rice","دجاج مدفون، رز بهارات"],
    ["mandi","lamb","kabsa","Lamb kabsa","كبسة لحم","Bait Al Kabsa","بيت الكبسة",58,80,1500,"Lamb, kabsa rice, nuts, tomato salsa","لحم، رز كبسة، مكسرات، صلصة"],
    ["mandi","chicken","mandi","Chicken mathbi","مظبي دجاج","Hadramout Fire","نار حضرموت",32,42,1050,"Stone-grilled chicken, rice, salad","دجاج مشوي على الحجر، رز، سلطة"],
    ["mandi","chicken","kabsa","Half chicken kabsa","نص دجاج كبسة","Bait Al Kabsa","بيت الكبسة",22,28,980,"Half chicken on kabsa rice","نص دجاجة على رز كبسة"],
    ["grills","lamb","kebab","Lamb kebab plate","صحن كباب لحم","Fahm Grill","مشاوي فحم",42,58,1050,"Two lamb skewers, grilled tomato, bread, rice","سيخين كباب لحم، طماطم مشوية، خبز، رز"],
    ["grills","chicken","taouk","Shish tawook plate","صحن شيش طاووق","Fahm Grill","مشاوي فحم",34,44,780,"Marinated chicken cubes, garlic, fries","مكعبات دجاج متبلة، ثومية، بطاطس"],
    ["grills","lamb","kebab","Mixed grill for two","مشاوي مشكلة لشخصين","Jamr House","بيت الجمر",95,130,2300,"Kebab, tawook, lamb chops, bread, salads","كباب، طاووق، ريش، خبز، سلطات"],
    ["grills","chicken","taouk","Grilled half chicken","نص دجاج مشوي","Jamr House","بيت الجمر",26,34,720,"Charcoal chicken, garlic, pickles, bread","دجاج على الفحم، ثومية، مخلل، خبز"],
    ["grills","beef","kebab","Kofta skewers","أسياخ كفتة","Sikh & Salt","سيخ وملح",30,40,820,"Minced beef kofta, onion sumac salad, bread","كفتة لحم، سلطة بصل وسماق، خبز"],
    ["grills","lamb","kebab","Lamb chops","ريش غنم","Sikh & Salt","سيخ وملح",70,95,1150,"Grilled lamb chops, potatoes, salad","ريش مشوية، بطاطس، سلطة"],
    ["falafel","veg","falafel-samun","Falafel samoon","فلافل صامولي","Qurs Falafel","قرص فلافل",6,9,480,"Falafel, tahini, tomato, pickles, samoon","فلافل، طحينة، طماطم، مخلل، صامولي"],
    ["falafel","veg","ful","Ful with olive oil","فول بزيت الزيتون","Fatoor Yard","حوش الفطور",12,18,460,"Fava beans, olive oil, lemon, cumin, bread","فول، زيت زيتون، ليمون، كمون، خبز"],
    ["falafel","veg","falafel-samun","Falafel plate","صحن فلافل","Qurs Falafel","قرص فلافل",14,20,610,"Eight falafel, hummus, salad, bread","٨ حبات فلافل، حمص، سلطة، خبز"],
    ["falafel","veg","ful","Breakfast tray","صينية فطور","Fatoor Yard","حوش الفطور",35,48,1300,"Ful, falafel, eggs, cheese, tamees bread","فول، فلافل، بيض، جبن، خبز تميس"],
    ["pizza","veg","pizza","Margherita pizza","بيتزا مارغريتا","Forno 11","فورنو ١١",32,42,900,"Tomato, mozzarella, basil, wood-fired crust","طماطم، موزاريلا، ريحان، عجينة فرن حطب"],
    ["pizza","veg","pizza-2","Vegetable pizza","بيتزا خضار","Forno 11","فورنو ١١",34,44,880,"Peppers, olives, mushrooms, onion, mozzarella","فلفل، زيتون، مشروم، بصل، موزاريلا"],
    ["pizza","chicken","pizza-2","BBQ chicken pizza","بيتزا دجاج باربكيو","Slice Society","سلايس سوسايتي",38,48,1020,"BBQ chicken, onion, mozzarella","دجاج باربكيو، بصل، موزاريلا"],
    ["pizza","beef","pizza","Beef pepperoni pizza","بيتزا ببروني لحم","Slice Society","سلايس سوسايتي",39,49,1080,"Beef pepperoni, mozzarella, tomato","ببروني لحم، موزاريلا، طماطم"],
    ["pizza","veg","pasta","Spaghetti pomodoro","سباغيتي بومودورو","Pasta Lane","باستا لين",29,38,720,"Spaghetti, tomato sauce, parmesan, basil","سباغيتي، صلصة طماطم، بارميزان، ريحان"],
    ["pizza","chicken","pasta","Chicken alfredo pasta","باستا ألفريدو دجاج","Pasta Lane","باستا لين",36,46,980,"Fettuccine, creamy sauce, grilled chicken","فيتوتشيني، صوص كريمي، دجاج مشوي"],
    ["sushi","fish","sushi","Sushi platter (24 pcs)","طبق سوشي ٢٤ قطعة","Umi Bar","أومي بار",95,130,980,"Maki, nigiri and rolls, soy, wasabi, ginger","ماكي، نيغيري، رولز، صويا، واسابي، زنجبيل"],
    ["sushi","fish","sushi-2","Salmon nigiri (6 pcs)","نيغيري سلمون ٦ قطع","Umi Bar","أومي بار",42,55,360,"Fresh salmon over rice","سلمون طازج على رز"],
    ["sushi","fish","sushi","Crispy shrimp roll","رول روبيان مقرمش","Roll Riyadh","رول الرياض",38,48,520,"Tempura shrimp, avocado, spicy mayo","روبيان تمبورا، أفوكادو، مايونيز حار"],
    ["sushi","fish","sushi-2","Mixed nigiri set","تشكيلة نيغيري","Roll Riyadh","رول الرياض",58,75,480,"Salmon, tuna and shrimp nigiri","نيغيري سلمون وتونة وروبيان"],
    ["sushi","veg","sushi","Veggie maki box","بوكس ماكي نباتي","Umi Bar","أومي بار",32,40,420,"Cucumber, avocado and carrot maki","ماكي خيار وأفوكادو وجزر"],
    ["biryani","chicken","biryani","Chicken biryani","برياني دجاج","Masala Darbar","مسالا دربار",24,32,950,"Basmati rice, spiced chicken, raita","رز بسمتي، دجاج بالبهارات، رايتا"],
    ["biryani","lamb","biryani-2","Mutton biryani","برياني لحم","Masala Darbar","مسالا دربار",32,42,1100,"Lamb, basmati, fried onion, raita","لحم، رز بسمتي، بصل مقلي، رايتا"],
    ["biryani","chicken","biryani","Hyderabadi dum biryani","برياني حيدر آبادي","Spice Route","طريق البهارات",28,36,1000,"Slow-sealed pot, chicken, saffron","قدر مختوم، دجاج، زعفران"],
    ["biryani","veg","biryani-2","Vegetable biryani","برياني خضار","Spice Route","طريق البهارات",20,26,720,"Basmati, seasonal vegetables, raita","رز بسمتي، خضار، رايتا"],
    ["biryani","chicken","biryani","Chicken tikka with rice","تكا دجاج مع رز","Tandoor Twelve","تندور ١٢",26,34,860,"Tandoor chicken tikka, rice, mint chutney","تكا دجاج تندوري، رز، صلصة نعناع"],
    ["kunafa","sweet","kunafa","Nutella kunafa","كنافة نوتيلا","Qatr Sweets","حلويات قطر",16,24,680,"Crisp kunafa, Nutella, crushed pistachio","كنافة مقرمشة، نوتيلا، فستق"],
    ["kunafa","sweet","luqaimat","Luqaimat with date syrup","لقيمات بدبس التمر","Dibs & Dough","دبس وعجين",12,18,520,"Fried dough balls, date syrup, sesame","لقيمات مقلية، دبس، سمسم"],
    ["kunafa","sweet","kunafa-2","Kunafa by the kilo","كنافة بالكيلو","Qatr Sweets","حلويات قطر",60,80,3200,"A full tray of cheese kunafa to share","صينية كنافة بالجبن للمشاركة"],
    ["kunafa","sweet","luqaimat","Luqaimat with saffron cream","لقيمات بكريمة الزعفران","Dibs & Dough","دبس وعجين",16,22,610,"Luqaimat, saffron cream, pistachio","لقيمات، كريمة زعفران، فستق"],
    ["kunafa","sweet","kunafa","Kunafa cup","كوب كنافة","Sweet Spot","سويت سبوت",10,14,390,"Kunafa layers with cream in a cup","طبقات كنافة مع كريمة في كوب"]
  ];
  S.forEach((r, i) => {
    const a = AREAS[i % AREAS.length];
    window.NAFSI_DISHES.push({
      id: "sample-" + (i + 1), cat: r[0], protein: r[1], img: "/img/" + r[2] + ".jpg", sample: true,
      dish: { en: r[3], ar: r[4] }, rest: { en: r[5], ar: r[6] }, area: { en: a[0], ar: a[1] },
      price: [r[7], r[8]], kcal: r[9], inside: { en: r[10], ar: r[11] }
    });
  });
})();
