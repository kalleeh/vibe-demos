/* Patienter, repliker, behandlingar och priser. */
export const kr = n => Math.round(n).toLocaleString("sv-SE");
export const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ── Behandlingar ─────────────────────────────────────────────────── */
export const JOBS = {
  tandsten: { name: "Ta bort tandsten", price: 650, steps: ["scrape", "suck"], find: "Tandsten. Gul, hård och väldigt nöjd med sin plats." },
  puts: { name: "Putsa tänderna", price: 450, steps: ["plaque", "suck"], find: "Beläggningar. Kaffe, te och lite allmänt liv." },
  hål: { name: "Laga hålet", price: 1450, steps: ["numb", "drill", "suck", "air", "fill", "cure", "polish"], find: "Ett litet mörkt hål. Resten av tanden är frisk." },
  dra: { name: "Dra ut tanden", price: 1200, steps: ["numb", "pull", "bite"], find: "Tanden vickar åt alla håll. Den går inte att rädda." },
  krona: { name: "Sätta en krona", price: 3200, steps: ["numb", "drill", "air", "crown", "cure", "bite"], find: "En stor spricka. Tanden behöver en hel ny hatt." }
};
export const SILLY = ["Måla över med Tipp-Ex", "Klappa den och hoppas", "Anmäla den till Skatteverket", "Låtsas som ingenting", "Sjunga för den", "Vänta till efter midsommar", "Byta ut den mot ett majskorn", "Skicka den på kurs"];
export const CROWNS = { porslin: { name: "Porslin", note: "Syns inte", extra: 0 }, guld: { name: "Guld", note: "Syns från Åland", extra: 900 } };

/* tool: rätt instrument. mode: work = mouth.work, hold = håll still vid tanden. */
export const STEPS = {
  scrape: { tool: "skrapa", mode: "work", action: "scrape", rate: 1.1, title: "Skrapa bort tandstenen", tip: "Korta, snabba drag över det gula. Det sitter hårt och lossnar bit för bit." },
  plaque: { tool: "puts", mode: "work", action: "polish", rate: 1.1, title: "Putsa tänderna", tip: "Gnugga över hela tanden tills det blänker. Tandkött räknas inte." },
  numb: { tool: "spruta", mode: "hold", secs: 1.8, title: "Bedöva", tip: "Håll sprutan helt still i tandköttet vid ringen." },
  drill: { tool: "borr", mode: "work", action: "drill", rate: .7, title: "Borra bort det mörka", tip: "Bara det mörka. Frisk emalj vill vara i fred." },
  suck: { tool: "sug", mode: "hold", secs: 1.5, near: 2, title: "Sug rent", tip: "Håll sugen vid ringen. Akta tungan, den är nyfiken." },
  air: { tool: "luft", mode: "hold", secs: 1.3, near: 1.7, title: "Blås torrt", tip: "Håll luften mot tanden. Det kan ila lite." },
  fill: { tool: "fyllning", mode: "work", action: "fill", rate: 1.1, title: "Fyll hålet", tip: "Tryck i fyllning tills hålet är borta." },
  cure: { tool: "lampa", mode: "work", action: "cure", rate: .5, near: 1.7, title: "Härda med blå lampan", tip: "Håll lampan stilla mot tanden. Titta inte in i den." },
  polish: { tool: "puts", mode: "work", action: "polish", rate: .8, title: "Putsa fyllningen", tip: "Gnugga lagningen slät." },
  pull: { tool: "tång", mode: "pull", title: "Vicka loss tanden", tip: "Ta tag i tanden och vicka från sida till sida." },
  crown: { mode: "choice", title: "Välj krona", tip: "Porslin eller guld? Patienten har säkert åsikter." },
  bite: { mode: "tap", title: "Bit ihop", tip: "Be patienten bita ihop försiktigt." }
};
export const TOOLS = { spegel: "Spegel", sond: "Sond", skrapa: "Skrapa", borr: "Borr", sug: "Sug", spruta: "Spruta", fyllning: "Fyllning", lampa: "Lampa", puts: "Puts", "tång": "Tång", luft: "Luft" };
export const WRONG_TOOL = {
  borr: "Borren? Nu? Patienten såg det där.", spruta: "Sprutan har redan gjort sitt. Eller väntar på sin tur.", "tång": "Lugn med tången. Vi är inte i en verkstad.",
  sug: "Det finns inget att suga upp än. Utom möjligen tungan.", lampa: "Fint ljus, men fel tillfälle.", luft: "Nu blåser det bara i mungipan.", puts: "Puts är alltid trevligt, men inte just nu.",
  fyllning: "Fyllning utan hål blir mest en tuggis.", skrapa: "Det finns inget att skrapa på här.", spegel: "Du är fin i håret. Välj ett annat instrument.", sond: "Sonden har hittat det den ska. Välj ett annat instrument."
};

/* ── Uppgraderingar ───────────────────────────────────────────────── */
export const UPGRADES = [
  { id: "klister", name: "Klisterlappar", cost: 350, text: "En per patient. Gör underverk även på vuxna." },
  { id: "musik", name: "Hissmusik", cost: 600, text: "Lugnar alla utom dig." },
  { id: "lampa", name: "Starkare härdlampa", cost: 900, text: "Fyllningen härdar dubbelt så fort." },
  { id: "kaffe", name: "Riktigt kaffe i väntrummet", cost: 1000, text: "Patienterna ger mer dricks." },
  { id: "stol", name: "Skönare stol", cost: 1300, text: "Patienten orkar gapa längre." },
  { id: "bubbel", name: "Bedövning med bubbelgumssmak", cost: 1500, text: "Sprutan känns knappt." },
  { id: "akvarium", name: "Akvarium", cost: 1700, text: "Alla är lugnare när de sätter sig. Fisken heter Karies." },
  { id: "turbo", name: "Turboborr", cost: 2100, text: "Borrar nästan dubbelt så fort." },
  { id: "tyst", name: "Tyst borr", cost: 2600, text: "Låter som en mygga i stället för en moped." },
  { id: "neon", name: "Neonskylt: TÄNDER", cost: 5000, text: "Du kan ta 15 procent mer betalt. Grannarna är delade." }
];

/* ── Patienter ────────────────────────────────────────────────────────
   nerve: nervositet vid start. pain, noise, time: hur känslig patienten är. */
export const PATIENTS = [
  { id: "chefen", name: "Chefen", who: "beställde spelet", nerve: 10, pain: .7, noise: .5, time: .6, humor: .9, sleepy: true, crown: "guld",
    look: { skin: "#cc9376", hair: "#0c0b0c", hairStyle: "spiky", eyes: "#1a0e09", glasses: false, beard: false, extra: null, age: "adult",
      lips: "#a54d55", lidOpen: .56, browSize: .8, eyeTilt: .03, shirtStyle: "check", shirt: "#8d95ab", pants: "#2f3a55",
      shape: { w: 1.06, nose: 1.02, eyeX: 3.0, eyeY: 7.35, eyeZ: -.4, eyeR: 1.42, chin: .95, chinUp: .9, cheek: 1.04, brow: .75, jaw: .98, nostrilX: .95 },
      // Fotohud: marks är bildpunkter i chefen.jpg. Saknas bilden visas det målade ansiktet.
      face: { url: "./assets/chefen.jpg", marks: { size: [675, 976], eyes: [[185, 376], [486, 372]], brows: [[168, 262], [516, 258]], noseTip: [338, 564],
        nostrils: [[278, 599], [384, 600]], mouth: [[222, 726], [452, 730]], lipTop: [338, 706], lipBottom: [342, 784], chin: [344, 952],
        edges: [[26, 384], [648, 384]], jaw: [[66, 696], [614, 696]] } } },
    says: { tandsten: "Hej! Det är nyårsafton, så vi tar det lugnt. Bara lite tandsten. Och en liten grej till, men den kommer jag på sen.", puts: "Kan du göra tänderna lite mer färgglada? Nej, vänta. Vita. Vi kör på vita.", hål: "Det är ett litet hål. Laga det, och när du ändå är där inne har jag en liten grej till.", krona: "Tanden sprack på en knäckbit. Jag vill ha en ny, gärna i 3D. Och den ska funka i telefonen.", dra: "Den här är lös. Ja, kör!" },
    prat: ["Bara en liten grej till.", "Låter bra. Fortsätt.", "Går det att göra parallellt?", "Väck mig till tolvslaget.", "Kan man flyga den här stolen?", "Kan du styra borren genom att luta på telefonen?"],
    aj: ["Aj! Det där lägger vi i nästa version.", "Oj. Kan man ångra det där?"], buller: ["Medan du ändå borrar: bara en liten grej till."],
    panik: ["Vi tar en paus och tänker om!", "Chefen har gått ut i korridoren för att kolla på raketer. Klockan är kvart över fyra. Han har redan tre nya idéer."], klar: ["Perfekt. Är det live nu? Lägg ut det live.", "Snyggt! Ut med leendet i produktion. Bara en liten grej till …"] },
  { id: "gunbritt", name: "Gun-Britt", who: "71 år, bakar till allt", nerve: 12, pain: .8, noise: .7, time: .8, humor: .9,
    look: { lips: "#b4565a", browSize: .8, skin: "#f0c8ae", hair: "#e9e6e2", hairStyle: "bun", eyes: "#5b83a6", glasses: true, beard: false, extra: null, age: "old", shape: { w: .96, nose: 1.0, jaw: .92, chin: .92, cheek: .95, brow: .9 } },
    says: { tandsten: "Hej, lilla vän! Det känns strävt där bak på tänderna. Jag tror att det är mandelmassa från 1987.", puts: "Barnbarnet sa att jag har kaffetänder. Kan du ordna det före kyrkkaffet?", hål: "Det ilar så förskräckligt när jag provsmakar sockerkakan. Och jag måste ju provsmaka." },
    prat: ["Har du ätit ordentligt i dag?", "Jag har bullar i väskan.", "Vad varma händer du har!", "Min Rune hade löständer. Två par, ett till helgen."],
    aj: ["Oj då! Nu kom kardemumman tillbaka.", "Usch, det där kände jag ända ner i tofflorna."], buller: ["Den låter precis som min hushållsassistent."],
    panik: ["Nu får det vara fikapaus!", "Gun-Britt har stängt munnen och plockat fram en termos. Hon tänker inte börja om förrän du har tagit en bulle."], klar: ["Så fint! Här får du en bulle. Nej, två.", "Tack, snälla du. Du är duktigare än han på tv."] },
  { id: "sten", name: "Kapten Sten", who: "68 år, sjöman med guldtand", nerve: 22, pain: .6, noise: .6, time: 1.1, humor: .8, gold: "23", crown: "guld",
    look: { skin: "#d9a07c", hair: "#d8d8d4", hairStyle: "short", eyes: "#3d7ea6", glasses: false, beard: true, extra: "captain", age: "old", shape: { w: 1.06, nose: 1.25, jaw: 1.05, eyeX: 2.95 } },
    says: { hål: "Det har slagit läck där bak. Jag har tätat med tuggummi, men hon tar in vatten.", tandsten: "Det sitter havstulpaner på mina tänder. Skrapa skrovet, tack.", krona: "En tand sprack när jag öppnade en konservburk. Jag vill ha guld, så att fyren har något att svara på.", dra: "En av gastarna där framme har lossnat från däck. Över bord med honom!" },
    prat: ["Det blåser upp från sydväst.", "I Rio drog de tänder med ankarspel.", "Jag har sett större hål i Biscayabukten.", "Guldtanden vann jag på Åland."],
    aj: ["Kors i segelduken!", "Mayday! Mayday!"], buller: ["Det där är ingen borr, det är en utombordare."],
    panik: ["Alle man i livbåtarna!", "Kapten Sten har gått ut på trappan för att titta på vädret. Han säger att det kan ta en stund. Det är sol."], klar: ["Klart skepp! Hon flyter som ny.", "Bra jobbat, styrman. Du får mönstra på när du vill."] },
  { id: "vlad", name: "Greve Vladislav", who: "412 år, jobbar natt", nerve: 25, pain: .7, noise: 1.1, time: .8, humor: .6, only: ["puts", "tandsten"], teeth: { puts: ["13", "12", "22", "23"] },
    look: { skin: "#d9dce6", hair: "#17151d", hairStyle: "slick", eyes: "#a02838", glasses: false, beard: false, extra: "vampire", age: "adult", shape: { w: .9, nose: 1.08, jaw: .9, chin: 1.0, cheek: 1.0, brow: 1.3 } },
    says: { puts: "God afton. Bara hörntänderna, tack. De andra är mest till för syns skull.", tandsten: "Fyrahundra år utan tandtråd. Döm mig inte. Jag har dödat för mindre. Nej, jag skojar." },
    prat: ["Kan du dra ner persiennen lite?", "Du har en mycket fin hals. Ur medicinsk synpunkt.", "Är det vitlök i den där tandkrämen?", "Jag åt en tandläkare en gång. Middag, menar jag. Med en tandläkare."],
    aj: ["Vid min mormors kista!", "Försiktigt! Det där är mitt arbetsredskap."], buller: ["Mina fladdermusöron klarar inte det där ljudet."],
    panik: ["Det räcker! Jag är en fladdermus!", "Greven hänger upp och ner i lampan och vägrar öppna munnen. Han ser rätt nöjd ut, men svår att behandla."], klar: ["Utmärkt. Man kan nästan spegla sig i dem. Inte jag, men någon annan.", "Jag bjuder gärna på middag. Du behöver inte äta något."] },
  { id: "pia", name: "Doktor Pia", who: "44 år, tandläkare med tandläkarskräck", nerve: 48, pain: 1.1, noise: 1.3, time: 1, humor: .8,
    look: { lips: "#b34650", browSize: .7, skin: "#e8b796", hair: "#7a4427", hairStyle: "bob", eyes: "#4e7a4c", glasses: true, beard: false, extra: "mask", age: "adult", shape: { w: .96, nose: .84, jaw: .86, chin: .82, cheek: 1.02, brow: .55 } },
    says: { hål: "Jag är själv tandläkare. Det är ett hål, jag vet exakt vad du ska göra, och därför är jag livrädd.", krona: "Tanden är sprucken. Jag försökte laga den själv i backspegeln. Vi pratar inte om det.", puts: "Bara en puts, sa jag till mig själv i bilen. I fyrtio minuter. På parkeringen.", tandsten: "Jag säger till alla att använda tandtråd. Säg inget. Bara skrapa." },
    prat: ["Är det där en trettiosjua eller en trettiosexa?", "Så där håller inte jag borren.", "Säg inte att det kan ila lite. Jag vet vad det betyder.", "Andas, Pia. Andas."],
    aj: ["Det där är jag som brukar säga att det inte känns!", "Aj! Förlåt. Jag tar tillbaka allt jag sagt till mina patienter."], buller: ["Åh nej. Det är det ljudet. Det är mitt eget ljud."],
    panik: ["Jag har kommit på att jag har en patient!", "Pia har låst in sig i förrådet och räknar bomullsrullar. Hon är uppe i 212 och låter lugnare."], klar: ["Var det allt? Det var ju ingenting! Säger jag. Som tandläkare.", "Snygg kontaktpunkt. Jag gråter lite, men det är av yrkesstolthet."] },
  { id: "alva", name: "Alva", who: "7 år, har döpt alla sina tänder", nerve: 28, pain: 1.1, noise: 1, time: 1.3, humor: 1, kid: true, only: ["puts", "hål", "dra"], teeth: { dra: ["41"] },
    look: { browSize: .6, skin: "#f3c7a6", hair: "#d98b3a", hairStyle: "pigtails", eyes: "#4a7fb0", glasses: false, beard: false, extra: "freckles", age: "child" },
    says: { puts: "Kan du tvätta mina tänder? De har varit i sandlådan. Allihop.", hål: "Bosse har ont. Han är en kindtand. Han gillar inte klubbor, men han får dem ändå.", dra: "Lill-Lisa vickar! Hon ska flytta till tandfén. Vi har haft avskedsfest." },
    prat: ["Kan tänder drömma?", "Har du också en tand som heter Bosse?", "Jag kan räkna till hundra med tungan.", "Vem borrar i tandläkaren?"],
    aj: ["Du skrämde Bosse!", "Aj! Nu måste du säga förlåt till hela raden."], buller: ["Den låter som ett argt bi!"],
    panik: ["Nu är munnen stängd för dagen!", "Alva har dragit tröjan över huvudet. Någonstans inifrån hörs att tänderna har möte."], klar: ["Alla tänder säger tack! Utom Göran, han är blyg.", "Kan jag få komma i morgon också?"] },
  { id: "basso", name: "Ragnar Basso", who: "52 år, operasångare", nerve: 30, pain: 1, noise: .6, time: .6, humor: .7,
    look: { skin: "#e3ae8b", hair: "#33241c", hairStyle: "curly", eyes: "#5f4028", glasses: false, beard: true, extra: "bowtie", age: "adult", shape: { w: 1.1, nose: 1.14, jaw: 1.08, chin: 1.02, cheek: 1.08 } },
    says: { hål: "Det viiisslar när jag tar höga C! Publiken tror att tekokaren är på!", tandsten: "Mina tänder är resonanslåda. Någon har lagt grus i den.", krona: "Jag tog i så mycket i Tosca att en tand spraaack. Stående ovationer!", puts: "Premiär i kväll. Första raden ska kunna sminka sig i mina framtänder." },
    prat: ["Aaaaaaa! Förlåt, vana.", "Akustiken här inne är förvånansvärt bra.", "Kan du borra i F-dur?", "Jag dör i tredje akten. Varje kväll."],
    aj: ["O ve! O smärta! O aj!", "Det där var ett högt C. Nästan ett D."], buller: ["Borren ligger en kvartston för lågt."],
    panik: ["Riiidåå!", "Ragnar har låtit ridån gå ner. Han står i korridoren och tar emot applåder från en krukväxt."], klar: ["Bravo! Bravissimo! Du får två biljetter. Du får sova under andra akten.", "Laaaa! Hör du? Inget vissel!"] },
  { id: "tindra", name: "Tindra Glow", who: "24 år, filmar allt", nerve: 26, pain: 1.1, noise: .9, time: 1, humor: .7,
    look: { lips: "#c2506a", browSize: .62, skin: "#eebd9c", hair: "#f3a9c4", hairStyle: "long", eyes: "#6aa5a0", glasses: false, beard: false, extra: "earrings", age: "adult", shape: { w: .93, nose: .8, jaw: .85, chin: .8, cheek: 1.05, brow: .5, eyeR: 1.54 } },
    says: { puts: "Hej, alla fina! Vi är hos tandläkaren! Säg hej! De här ska bli vitare än mitt kök.", hål: "Okej, så jag har typ ett hål? Men ett estetiskt hål. Kan det vara kvar till på torsdag?", tandsten: "Mina följare säger att jag har tandsten. En av dem är min mamma." },
    prat: ["Kan du göra det där en gång till, fast mot fönstret?", "Vilken är min bästa sida? Uppe eller nere?", "Det här blir en serie i sju delar.", "Får jag tagga dig?"],
    aj: ["Aj! Det där klipper vi bort.", "Okej, det där var inte på varumärket."], buller: ["Kan borren vara tyst? Jag spelar in."],
    panik: ["Jag måste ta det här samtalet!", "Tindra sänder live från toaletten med rubriken ”Min sanning”. 14 personer tittar. En är hennes mamma."], klar: ["Fem av fem! Länk i bion!", "Mina tänder är så vita att kameran gav upp."] },
  { id: "jimmy", name: "Jimmy Muren", who: "29 år, målvakt i division 3", nerve: 14, pain: .4, noise: .6, time: 1.2, humor: 1, teeth: { dra: ["11", "21", "12", "41", "31"] },
    look: { skin: "#dfa583", hair: "#a87b3f", hairStyle: "mullet", eyes: "#47719c", glasses: false, beard: false, extra: "plaster", age: "adult", shape: { w: 1.04, nose: 1.04, jaw: 1.1, chin: 1.12, cheek: .96, brow: 1.15 } },
    says: { dra: "Tja! Pucken tog i tanden och tanden tog i pucken. Oavgjort. Dra den bara.", krona: "En tand sprack i lördags. Vi förlorade med 9–1, men jag räddade en. Med munnen.", hål: "Lagläkaren sa att det är hål. Lagläkaren är min brorsa. Han kör truck.", tandsten: "Skrapa på, doktorn. Jag kör ändå bara korv och energidryck." },
    prat: ["Känns inte. Vad gör du?", "Hur många minuter är det kvar av perioden?", "Morsan sparar mina tänder i en burk. Hon behöver en större burk.", "Får jag ha hjälmen på?"],
    aj: ["Utvisning! Två minuter!", "Haha, aj. Bra tryck!"], buller: ["Låter som ismaskinen. Mysigt."],
    panik: ["Time-out!", "Jimmy har satt sig i utvisningsbåset, alltså städskåpet. Han sitter av sina två minuter."], klar: ["Snyggt! Nu ser jag ut som en som vinner.", "Schysst! Du kan få en matchbiljett. Vi har gott om plats."] },
  { id: "torgny", name: "Torgny Järnskägg", who: "39 år, viking på helgerna", nerve: 20, pain: .6, noise: .8, time: .9, humor: .6, needle: 26, crown: "guld",
    look: { skin: "#e2ab88", hair: "#b5562a", hairStyle: "braids", eyes: "#4d7a8c", glasses: false, beard: true, extra: "viking", age: "adult", shape: { w: 1.1, nose: 1.2, jaw: 1.1, brow: 1.3 } },
    says: { hål: "Hell dig, tandsmed! Drick ur hornet, sa de. Det var saft i. Nu har jag hål.", dra: "En tand hänger löst efter slaget vid Ica Maxi. Slit ut den! Men ingen spruta.", krona: "Jag bet i skölden. Man ska bita i skölden. Skölden vann.", tandsten: "Det är runsten på mina tänder. Läs den högt innan du skrapar." },
    prat: ["Mitt svärd heter Gunilla.", "Jag är inte rädd för något. Vad är det där för nål?", "Till vardags säljer jag försäkringar.", "Harald Blåtand hade gråtit nu."],
    aj: ["Oden, ge mig styrka! Eller en filt!", "Det där var inte en vikings skrik. Det var vinden."], buller: ["Tors hammare låter mindre än så."],
    panik: ["Reträtt! Mot skeppen!", "Torgny har byggt en sköldborg av väntrummets tidningar. Bakom den hörs någon viska ”inte sprutan”."], klar: ["Skalderna ska sjunga om dig! Eller så skriver jag ett omdöme.", "Du får min näst bästa yxa. Den är av plast."] },
  { id: "lennart", name: "Lennart Kvist", who: "58 år, revisor", nerve: 24, pain: .9, noise: 1, time: 1.4, humor: .45,
    look: { skin: "#ebbd9f", hair: "#8d8a85", hairStyle: "bald", eyes: "#68707c", glasses: true, beard: false, extra: "tie", age: "adult", shape: { w: .98, nose: 1.15, jaw: .95, chin: .88, cheek: .92 } },
    says: { hål: "Jag har en avvikelse i tandraden. Storlek: två millimeter. Jag har fört protokoll.", tandsten: "Det har byggts upp en skuld av tandsten. Jag vill reglera den före årsskiftet.", puts: "En standardputs. Inga tillval. Jag har läst prislistan två gånger.", krona: "En tand är avskriven i förtid. Den behöver ersättas. Porslin, det är avdragsgillt. Det är det inte, men man får hoppas.", dra: "En av framtänderna följer inte regelverket. Den rör sig." },
    prat: ["Du är fyra minuter efter schemat.", "Är sugen inkluderad i priset?", "Jag har tjugoåtta tänder. Jag räknar dem varje fredag.", "Vill du se mina kvitton?"],
    aj: ["Det där var inte budgeterat!", "Jag antecknar det som en incident."], buller: ["71 decibel. Gränsen går vid 70."],
    panik: ["Jag begär ajournering!", "Lennart sitter i väntrummet och skriver en avvikelserapport. Den har redan bilagor."], klar: ["Inga anmärkningar. Det är det finaste jag kan säga.", "Godkänt utan reservation. Får jag kvittot i två exemplar?"] },
  { id: "olle", name: "Olle Nattsten", who: "33 år, nybliven trebarnspappa", nerve: 8, pain: .7, noise: .5, time: .3, humor: .8, sleepy: true, crown: "porslin",
    look: { skin: "#d6a07d", hair: "#4b3526", hairStyle: "messy", eyes: "#6b5238", glasses: false, beard: true, extra: "bags", age: "adult", shape: { w: 1.0, nose: 1.02, jaw: 1.0, chin: .98, cheek: .95, brow: 1.05 } },
    says: { hål: "Får man ligga ner här? Hela tiden? Jo, ett hål också. Ta god tid på dig.", tandsten: "Skrapa hur länge du vill. Finns det en filt?", puts: "Jag har borstat tänderna med zinksalva. Två gånger. Hjälp mig.", krona: "En tand sprack på en legobit. Fråga inte varför den var i munnen." },
    prat: ["Zzz… nej, jag är vaken!", "Det är så tyst här. Så underbart tyst.", "Kan du bedöva hela mig?", "Vem har nappen? Förlåt. Fel plats."],
    aj: ["Va? Är det min tur att gå upp?", "Aj! Jag drömde om en strand."], buller: ["Borren är rätt rogivande, faktiskt."],
    panik: ["Jag måste hem och natta!", "Olle har somnat i väntrummets lekhörna under ett gosedjur. Ingen har hjärta att väcka honom. Utom du."], klar: ["Redan klart? Kan du hitta ett hål till?", "Bästa timmen på tre år. Jag bokar en ny tid i morgon."] },
  { id: "melvin", name: "Melvin", who: "8 år, förhandlar med tandfén", nerve: 30, pain: 1, noise: .9, time: 1.2, humor: 1, kid: true, only: ["dra", "puts", "hål"], teeth: { dra: ["11", "21", "31"] },
    look: { browSize: .7, skin: "#a8714d", hair: "#1f1713", hairStyle: "afro", eyes: "#3c2a1e", glasses: true, beard: false, extra: null, age: "child" },
    says: { dra: "Den här är lös. Tandfén betalar tjugo kronor, men jag tänker begära femtio.", puts: "Rena tänder är värda mer. Jag har kollat upp det.", hål: "Jag har ett hål. Kan man hyra ut det?" },
    prat: ["Vad tar du per tand?", "Känner du tandfén personligen?", "Kan man få förskott?", "Min kompis fick en hundring. Han bor på Lidingö."],
    aj: ["Det där blir tio kronor extra!", "Aj! Jag vill prata med tandfén."], buller: ["Får jag prova den sen?"],
    panik: ["Förhandlingen är avbruten!", "Melvin sitter under skrivbordet med armarna i kors. Han har skrivit en lista med krav. Överst står glass."], klar: ["Bra affär. Vi ses nästa tand.", "Du får fem procent av det jag får av tandfén."] }
];
export const byId = id => PATIENTS.find(p => p.id === id);
export const ALVA_NAMES = Object.fromEntries("17 Farbror Nils,16 Maja,15 Kvarg,14 Doris,13 Vampyr-Ville,12 Pyret,11 Stora Siv,21 Lilla Siv,22 Pelle,23 Spetsen,24 Göran,25 Ärtan,26 Bosse,27 Bosses mamma,47 Tuggan,46 Kerstin,45 Mumlet,44 Hugo,43 Kajsa,42 Prick,41 Lill-Lisa,31 Lasse,32 Prack,33 Rut,34 Knut,35 Smulan,36 Kungen,37 Drottningen".split(",").map(s => [s.slice(0, 2), s.slice(3)]));

/* ── Gemensamma repliker ──────────────────────────────────────────── */
export const LINES = {
  tickle: ["Hihi, det kittlas!", "Det där var tungan. Den bor där."], numbed: ["Jag känner inte läppen. Har jag kvar läppen?", "Min haka har åkt på semester.", "Jag tror att jag dreglar. Gör jag det? Säg nej."],
  good: ["Oj, det gick ju bra!", "Var det allt?", "Skönt!"], bad: ["Jag låtsas att jag inte hörde det där.", "Det där var roligare i väntrummet.", "Ha. Ha. Borra i stället."], laugh: ["Hahaha! Sluta, jag kan inte skratta med öppen mun!", "Den var så dålig att den var bra!", "Den tar jag på nästa släktmiddag!"],
  rinse: ["Gurgel, gurgel, spott. Det smakar mint och ånger.", "Gurgel … oj, jag svalde.", "Jag missade skålen. Förlåt, strumporna."], back: ["Okej då. Men bara för att du är snäll.", "Jag är tillbaka. Vi pratar inte mer om det."],
  fine: ["Den är frisk. Fin, till och med.", "Inget fel på den. Bra jobbat, tanden.", "Hel och ren. Gå vidare."], sticker: ["En klisterlapp? Till MIG?", "Får man ha den på jobbet?"],
  nonumb: ["Utan bedövning?! Jaha. Trevligt att ha känt dig.", "Det där kände jag i knäna!"]
};
export const JOKES = [
  "Vilken cykel åker tandläkare helst? Tandem.", "Varför gick mobilen till tandläkaren? Den hade blåtand.", "Varför blev tandläkaren aldrig arg? Hon bet ihop.", "Vad kallar man en björn utan tänder? Gelébjörn.",
  "Varför vill ingen spela kort med tandläkaren? Hon drar ut på det.", "Jag läste en bok om bedövning. Den berörde mig inte.", "Vad sa tanden när tandläkaren gick på lunch? Ta med en fyllning till mig.",
  "Hur många tandläkare behövs för att byta en glödlampa? En, men först säger hon att det kan ila lite.", "Mitt favoritverktyg hemma är också borren. Grannarna håller inte med.", "Vad gör en tandläkare i berg-och-dalbanan? Ber alla gapa stort.",
  "Vilka djur är bäst på att borra? Hackspettar. De har dock lång väntetid.", "Vad är skillnaden mellan mig och tandtrollen? Trollen tar inte betalt."
];
export const TALK = [
  ["Har du några planer för sommaren?", "Vi hyr en stuga i Bohuslän, om det inte regnar."], ["Använder du tandtråd varje dag?", "Definiera varje dag."], ["Vad jobbar du med nu för tiden?", "Det är en lång historia, och du har handen i min mun."],
  ["Har du sett något bra på tv?", "Ja, men jag tänker inte avslöja slutet."], ["Hur är det med familjen?", "Bra, tack. De väntar i bilen. Sedan i går."], ["Hittade du hit utan problem?", "Nej. Jag följde ljudet av borren."],
  ["Är det bekvämt så?", "Jag har en fot som sover och en näsa som kliar."], ["Gillar du lakrits?", "Är det en fråga eller en anklagelse?"]
];

/* Med öppen mun blir allt vokaler och h. */
export const gape = t => t.replace(/[bcdfgjklmnpqrstvwxz]+/gi, m => m[0] === m[0].toUpperCase() ? "H" : "h").replace(/h{2,}/gi, "h");
/* Med bedövad läpp blir allt lite blött. */
export const slur = t => t.replace(/ck/g, "gg").replace(/k/g, "g").replace(/t/g, "d").replace(/p/g, "b").replace(/s(?!ch)/g, "sch").replace(/K/g, "G").replace(/T/g, "D").replace(/P/g, "B");

/* ── Fallgenerator ────────────────────────────────────────────────── */
const SITES = {
  tandsten: ["43", "42", "41", "31", "32", "33"], puts: ["13", "12", "11", "21", "22", "23"],
  hål: ["16", "26", "36", "46", "15", "25", "35", "45", "14", "24", "34", "44"], dra: ["11", "21", "12", "22", "41", "31", "34", "44"], krona: ["16", "26", "36", "46", "15", "25"]
};
export function makeCase(p, done) {
  const can = Object.keys(p.says).filter(t => (!p.only || p.only.includes(t)) && (done >= 1 || t === "puts" || t === "tandsten") && (done >= 3 || t !== "krona"));
  const first = pick(can), jobs = [first];
  if (done >= 4 && Math.random() < .35) { const more = ["puts", "tandsten", "hål"].filter(t => t !== first && (!p.only || p.only.includes(t))); if (more.length) jobs.push(pick(more)); }
  const used = new Set(p.gold ? [p.gold] : []);
  return { p: p.id, jobs: jobs.map(type => {
    const pool = (p.teeth?.[type] || SITES[type]).filter(t => !used.has(t)), many = type === "puts" || type === "tandsten";
    let teeth;
    if (many) { const n = Math.min(pool.length, done < 1 ? 3 : 4), i = Math.floor(Math.random() * (pool.length - n + 1)); teeth = pool.slice(i, i + n); } else teeth = [pick(pool)];
    teeth.forEach(t => used.add(t));
    return { type, teeth };
  }) };
}
export function makeQueue(done, avoid = []) {
  if (done < 1) return ["gunbritt", "chefen", "tindra"].map((id, i) => i ? makeCase(byId(id), 0) : { p: id, jobs: [{ type: "tandsten", teeth: ["42", "41", "31"] }] });
  const q = [];
  for (const p of shuffle(PATIENTS)) if (q.length < 3 && !avoid.includes(p.id)) q.push(makeCase(p, done));
  // Tre olika sorters besök, så att valet betyder något.
  for (let i = 0; i < 12 && new Set(q.map(c => c.jobs[0].type)).size < Math.min(3, q.length); i++) { const k = Math.floor(Math.random() * 3); q[k] = makeCase(byId(q[k].p), done); }
  return q;
}
export const casePrice = c => c.jobs.reduce((n, j) => n + JOBS[j.type].price, 0);
export function options(type) {
  const real = shuffle(Object.keys(JOBS).filter(t => t !== type)).slice(0, 1).map(t => ({ t, name: JOBS[t].name }));
  return shuffle([{ t: type, name: JOBS[type].name }, ...real, { t: null, name: pick(SILLY) }]);
}
