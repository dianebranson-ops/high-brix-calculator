export const translations = {
  en: {
    nav: {
      home: "Home",
      soil: "Soil",
      brix: "Brix",
      foliar: "Foliar & Drench",
    },
    home: {
      chip: "Reams / Morgan Method",
      title: "High Brix Calc",
      subtitle:
        "Biological & High-Brix Soil Balancing Calculator (Reams / Morgan Method) — turn Morgan or LaMotte results into amendment guidance, plant °Brix targets, and foliar & drench advice.",
      ctaSoil: "Balance soil",
      ctaBrix: "Plant Brix",
      ctaFoliar: "Foliar & Drench",
      toolsTitle: "Three field tools",
      toolsSubtitle:
        "Works on your phone and computer. One calculator for soil balancing, plant °Brix targets, and foliar & drench advice.",
      soilTitle: "Soil balancing",
      soilBody:
        "Enter Morgan or LaMotte results for ratios, ERGS, and amendment rates.",
      brixTitle: "Plant Brix",
      brixBody:
        "Search Poor / Avg / Good / Excellent °Brix targets, with insect immunity at 12°.",
      foliarTitle: "Foliar & Drench",
      foliarBody:
        "Match sap Brix and growth stage to a maintenance drench or corrective foliar mix with safety guardrails.",
    },
    brix: {
      page: {
        chip: "Crop Brix reference",
        title: "Refractometer targets",
        subtitle:
          "Full Carey Reams 58-crop Poor / Average / Good / Excellent sap readings. Flag anything at or above 12 °Brix as the insect immunity threshold.",
      },
      searchLabel: "Search crops",
      searchPlaceholder: "Apples, alfalfa, vegetables…",
      intro:
        "Carey Reams 58-crop refractometer °Brix benchmarks (Fruits / Vegetables / Grasses). Readings at or above {threshold} °Brix mark the insect immunity threshold.",
      noMatch: "No crops match.",
      showing: "Showing {shown} of {total} Reams crops.",
      insectNote: "≥{threshold} °Brix — insect immunity threshold",
      categories: {
        fruits: "Fruits",
        vegetables: "Vegetables",
        grasses: "Grasses",
      },
      tiers: {
        poor: "Poor",
        average: "Average",
        good: "Good",
        excellent: "Excellent",
        avgShort: "Avg",
        excShort: "Exc",
      },
      headers: {
        crop: "Crop",
        poor: "Poor",
        average: "Average",
        good: "Good",
        excellent: "Excellent",
      },
      grader: {
        title: "Interactive Brix grader",
        crop: "Crop",
        brix: "Sap °Brix reading",
        brixHint: "Enter 0–40 °Bx. Comma decimals are OK (e.g. 10,5).",
        emptyPrompt:
          "Enter a °Brix reading to see tier, progress, and pest-pressure guidance.",
        invalid:
          "Enter a valid °Brix reading between 0 and 40 (numbers only).",
        cropCategoryGroup: "General Crop Category",
        cropTableGroup: "Reams 58-crop table",
        progressAria: "Brix progress against crop thresholds",
        markerPoor: "Poor",
        markerAvg: "Avg",
        markerGood: "Good",
        markerExc: "Exc",
        pestLabel: "Pest pressure",
        readingSummary:
          "{value} °Bx · {threshold} °Bx insect immunity threshold",
      },
      pest: {
        elevated:
          "Below crop target ({good} °Bx) and below the 12 °Bx insect immunity threshold: Elevated vulnerability to piercing/sucking insects and fungal pressure.",
        moderate_floor_met:
          "Meets the 12 °Bx insect immunity threshold but is still below crop target ({good} °Bx): Moderate pest resistance; continue building sugar density.",
        moderate_target_met:
          "At/above crop target ({good} °Bx) but below the 12 °Bx insect immunity threshold: Good plant vigor; chewing insects may still feed until 12+ °Bx.",
        low_pressure:
          "At/above crop target ({good} °Bx) and the 12 °Bx insect immunity threshold: Complex sugars and complete proteins significantly deter insect feeding.",
      },
      lineQuality: {
        title: "Line-quality interpreter",
        subtitle:
          "Classic High Brix guidance from the refractometer shadow line — not a lab measurement.",
        unsure: "Not sure — choose a line appearance if you can see one.",
        sharp:
          "Sharp line: Indicates lower mineral/calcium density — simple, watery sugars.",
        fuzzy:
          "Fuzzy / blurry line: Classic High Brix indicator of complex sugars and calcium/mineral integration.",
        optionUnsure: "Not sure",
        optionSharp: "Sharp",
        optionFuzzy: "Fuzzy / Blurry",
        caveat:
          "Verify the prism is clean and sap is settled/filtered — particulates or cloudy sap can mimic a fuzzy line.",
      },
      checklist: {
        title: "Before You Test",
        calibrate: "Calibrate to 0 with distilled water.",
        clean: "Clean and dry the prism.",
        sample: "Sample the most recently matured leaf.",
        sameTime: "Test at the same time of day (peak 12:00–15:00).",
        avoidRain: "Avoid testing right after rain or irrigation.",
        median: "Take 2–3 drops and read the median.",
      },
      handoff: {
        corrective: "Generate corrective foliar/drench program →",
        maintenance: "Generate maintenance drench program →",
      },
      history: {
        title: "Brix History Log (Browser Only)",
        localBadge: "Stored locally in this browser only.",
        empty: "No readings saved yet. Use Quick Add to log a Brix reading.",
        quickAdd: "Quick Add",
        crop: "Crop",
        brix: "°Brix reading",
        brixHint: "Enter 0–40 °Bx. Comma decimals are OK (e.g. 10,5).",
        lineQuality: "Line quality",
        tag: "Tag",
        tags: {
          baseline: "Baseline",
          pre_foliar: "Pre-foliar",
          post_foliar_24_48h: "Post-foliar (24–48h)",
        },
        optionalMeta: "Optional notes",
        meta: {
          timeOfDay: "Time of day",
          leafPosition: "Leaf position",
          notes: "Notes",
        },
        save: "Save reading",
        delete: "Delete",
        clearAll: "Clear all",
        clearConfirm:
          "Clear all Brix history stored in this browser? This cannot be undone.",
        exportJson: "Export JSON",
        exportCsv: "Export CSV",
        reminder: "Re-test in 24–48h",
        delta: "{from} → {to} °Bx ({delta})",
        invalidBrix:
          "Enter a valid °Brix reading between 0 and 40 (numbers only).",
      },
    },
    cropNames: {
      Apples: "Apples",
      Avocados: "Avocados",
      Bananas: "Bananas",
      Blueberries: "Blueberries",
      Cantaloupe: "Cantaloupe",
      Casaba: "Casaba",
      Cherries: "Cherries",
      Coconut: "Coconut",
      Grapes: "Grapes",
      Grapefruit: "Grapefruit",
      Honeydew: "Honeydew",
      Kumquat: "Kumquat",
      Lemons: "Lemons",
      Limes: "Limes",
      Mangos: "Mangos",
      Oranges: "Oranges",
      Papayas: "Papayas",
      Peaches: "Peaches",
      Pears: "Pears",
      Pineapple: "Pineapple",
      Raisins: "Raisins",
      Raspberries: "Raspberries",
      Strawberries: "Strawberries",
      Tomatoes: "Tomatoes",
      Watermelons: "Watermelons",
      Alfalfa: "Alfalfa",
      "Pasture Grains": "Pasture Grains",
      Sorghum: "Sorghum",
      Asparagus: "Asparagus",
      Beets: "Beets",
      "Bell Peppers": "Bell Peppers",
      Broccoli: "Broccoli",
      Cabbage: "Cabbage",
      Carrots: "Carrots",
      Cauliflower: "Cauliflower",
      Celery: "Celery",
      "Corn Stalks": "Corn Stalks",
      "Corn (Young)": "Corn (Young)",
      "Cow Peas": "Cow Peas",
      Cucumbers: "Cucumbers",
      Endives: "Endives",
      "English Peas": "English Peas",
      Escarole: "Escarole",
      "Field Peas": "Field Peas",
      "Green Beans": "Green Beans",
      "Hot Peppers": "Hot Peppers",
      Kohlrabi: "Kohlrabi",
      Lettuce: "Lettuce",
      Onions: "Onions",
      Parsley: "Parsley",
      Peanuts: "Peanuts",
      Potatoes: "Potatoes",
      "Potatoes, Sweet": "Potatoes, Sweet",
      Romaine: "Romaine",
      Rutabagas: "Rutabagas",
      Squash: "Squash",
      "Sweet Corn": "Sweet Corn",
      Turnips: "Turnips",
    },
    foliar: {
      page: {
        chip: "Foliar & Drench Program",
        title: "Foliar & Drench Program",
        subtitle:
          "Match sap °Brix to the Reams crop table or a general crop category, then follow a maintenance root drench or a corrective foliar or drench mix with RBTI safety guardrails. Uses standard ready-made or homemade DIY inputs — no proprietary brands.",
      },
      howTo: {
        summary: "How to use Foliar & Drench Program",
        needTitle: "What you need",
        cropStrong: "Crop",
        cropRest:
          " — pick a Reams table crop, or a General Crop Category if the plant is not listed.",
        brixStrong: "Sap °Brix",
        brixRest:
          " — required. The program stays blank until a numeric reading is entered.",
        stageStrong: "Growth stage",
        stageRest:
          " — vegetative, pre-bloom, or fruiting / ripening. The seedling / low leaf area option appears only in vegetative growth.",
        soilStrong: "Soil state",
        soilRest:
          " — balanced, acidic, alkaline, or unknown. If a soil report was just balanced in this browser tab, pH can fill this field.",
        modeStrong: "Input mode",
        modeRest: " — Ready-made concentrates, or homemade DIY extracts.",
        getTitle: "What you get",
        getBody:
          "A maintenance root drench when Brix is at or above Good, or a corrective mix when Brix is below Good, with a plain-language reason, coverage, schedule, tank order, and safety warnings.",
        notTitle: "Not a soil-test substitute",
        notBody:
          "This program uses sap Brix and an optional soil-state choice. It does not pull ERGS or mineral deficits. For lime, gypsum, phosphate, and potash rates, use Soil Balancing.",
      },
      diyHowTo: {
        summary: "How to make the DIY extracts",
        wcaTitle: "Water-Soluble Calcium (WCA)",
        wcaSteps:
          "Crush clean eggshells, cover with white vinegar in a jar (it will fizz), steep 24–48 hours until bubbling stops, strain; dilute before use (approx 1–2 tsp strained extract per gallon).",
        wcapTitle: "Water-Soluble Calcium Phosphate (WCAP)",
        wcapSteps:
          "Char bones (barbecue/oven until black/charred, not gray ash), crush/powder, cover with white vinegar, steep 2–4 weeks until fizzing stops, strain; use ~1 tsp per gallon.",
        fpjTitle: "Fermented Plant Juice (FPJ)",
        fpjSteps:
          "Chop fast-growing plant shoots/leaves, mix 1:1 by weight with brown sugar, pack in jar, ferment 5–7 days, strain liquid.",
        compostTitle: "Compost extract / leachate",
        compostSteps:
          "Steep finished compost in non-chlorinated water (about 1 part compost to 5–10 parts water) for a few hours to 24h, stir occasionally, strain. Worm castings can be substituted.",
        bananaTitle: "Banana peel extract",
        bananaSteps:
          "Soak chopped banana peels in non-chlorinated water 24–48h (or ferment lightly with a little molasses), strain.",
        ashTitle: "Hardwood ash tea",
        ashSteps:
          "Steep clean hardwood ash in water (approx 1 cup ash per gallon), stir, let settle, strain through fine cloth. Caustic/alkaline (pH ~10–12). Handle with care, never mix with vinegar extracts in concentrate, and buffer final tank pH to 5.5–6.2.",
      },
      form: {
        inputMode: "Input mode",
        commercial: "Ready-made",
        homemade: "Homemade DIY",
        growthStage: "Growth stage",
        vegetative: "Vegetative",
        transition: "Pre-bloom",
        fruiting: "Fruiting / ripening",
        seedling: "Seedling / low leaf area",
        seedlingHelper:
          "Use for seedlings or very small plants with low leaf area. Forces a root drench during vegetative growth.",
        crop: "Crop",
        cropCategoryGroup: "General Crop Category",
        cropTableGroup: "Reams 58-crop table",
        cropCategories: {
          leafy_greens_brassicas: "Leafy Greens & Brassicas",
          fruiting_veg_melons: "Fruiting Veg & Melons",
          root_crops_tubers: "Root Crops & Tubers",
          tree_fruit_berries: "Tree Fruit & Berries",
          grains_legumes: "Grains & Legumes",
        },
        brix: "Brix reading (required)",
        brixHelper: "Leave blank and no program is generated.",
        brixError:
          "Enter a numeric Brix reading before generating a program.",
        soilState: "Soil state",
        unknown: "Unknown",
        balanced: "Balanced",
        acidic: "Acidic",
        alkaline: "Alkaline",
        soilHelper:
          "Manual default. Optional pH fill uses <6.2 acidic, 6.2–6.8 balanced, >6.8 alkaline.",
        activeReport: "Active soil report pH in this browser tab:",
        autoFilled: " — soil state filled from that pH.",
        fillFromPh: "Fill soil state from soil report pH",
        noActiveReport:
          "No active soil report in this browser tab. Balance a soil report first if you want optional pH auto-fill.",
        boron: "Boron applications this season",
        boronHelper:
          "Cap is 2. At 2, borax is omitted and the boron spray is not scheduled.",
        generate: "Build foliar & drench program",
      },
      result: {
        program: "Program",
        badgeFoliar: "FOLIAR SPRAY",
        badgeDrench: "ROOT DRENCH",
        corrective: "Corrective program",
        maintenance: "Maintenance biological drench",
        tier: "Tier",
        poor: "Poor",
        average: "Average",
        good: "Good",
        excellent: "Excellent",
        cropAt:
          "{crop} at {brix} °Brix (Poor {poor} / Avg {average} / Good {good} / Exc {excellent}).",
        print: "Print program / Save as PDF",
        printTip:
          "Tip: Uncheck \"Headers and footers\" in your print dialog for a clean PDF.",
        recipe: "Recipe per 1 gallon",
        nonChlorinated: "Non-chlorinated water.",
        diyInputs: "Homemade DIY inputs.",
        commercialInputs: "Ready-made inputs.",
        mixApply: "How to mix & apply",
        mixFoliar: "Foliar spray delivery for this program.",
        mixDrench: "Root drench delivery for this program.",
        tankOrder: "Tank order",
        blocked: "Blocked inputs",
        warnings: "Safety warnings",
        notes: "Notes",
      },
      reason: {
        maintenance:
          "Brix {reading} meets or exceeds Good ({good}) for {crop} → Maintenance Biological Drench (Root Drench).",
        belowGood:
          "Brix {reading} is below Good ({good}) for {crop} → Corrective program (10–14 day schedule).",
        atOrBelowAverage:
          "Brix {reading} is at/below Average → Corrective program (7 day schedule up to 3 weeks).",
        methodMaintenance: "Application method: ROOT DRENCH (maintenance)",
        methodSeedling:
          "Application method: ROOT DRENCH (seedling/low leaf area)",
        methodFoliar:
          "Application method: FOLIAR SPRAY (corrective, established leaf area)",
      },
      schedule: {
        maintenance:
          "Maintenance drench every 14–21 days, or after heavy rain.",
        boronPaused:
          "Corrective schedule paused for boron: season cap of 2 applications is reached. Re-test Brix and continue the rest of the corrective mix without borax.",
        poor:
          "Poor Brix: apply every 7 days for up to 3 weeks. Re-test 24–48 hours after each application.",
        average:
          "Average Brix (including readings strictly between Average and Good): apply every 10–14 days. Re-test 24–48 hours after spray. Switch to the maintenance drench when Brix reaches Good.",
      },
      coverage: {
        foliar: "Foliar: 1 gallon covers 500–1,000 sq ft. Mist leaves to drip.",
        drench:
          "Root drench: 1 gallon covers 50–100 sq ft, or 1 cup per plant, at the same 1× per-gallon concentration.",
      },
      recipe: {
        shared:
          "Same 1-gallon recipe for Foliar Spray and Root Drench. Only the delivery method and coverage change.",
        compostTea: "Compost tea / worm castings",
        liquidKelp: "Liquid kelp",
        humicAcid: "Humic acid",
        compostExtract: "Compost extract",
        molasses: "Blackstrap molasses",
        diluteFpj: "Dilute Fermented Plant Juice (FPJ)",
        waterSolubleCalcium: "Water-soluble calcium",
        fishHydrolysate: "Cold-processed fish hydrolysate",
        wca: "Water-Soluble Calcium (WCA)",
        fpj: "Fermented Plant Juice (FPJ)",
        liquidPhosphate: "Liquid phosphate",
        borax: "Pre-dissolved borax",
        wcap: "Water-Soluble Calcium Phosphate (WCAP)",
        potassiumOrKelp: "Soluble potassium sulfate or liquid kelp",
        unsulfuredMolasses: "Unsulfured blackstrap molasses",
        ashTea: "Hardwood ash tea",
        fulvicAcid: "Fulvic acid",
        chelatedTraces: "Chelated trace minerals",
        bananaPeel: "Banana peel extract (mild organic potassium)",
        noteWcaDose: "Use 1–2 tsp per gallon.",
        noteFpjDose: "Use 1–2 tsp per gallon.",
        noteBorax: "Dissolve borax in hot water before it enters the tank.",
        noteAsh: "Use 1–2 tbsp per gallon. Caustic; buffer before foliage contact.",
        noteFulvic: "Alkaline soil state: add fulvic acid as a mineral carrier.",
        noteTraces: "Alkaline soil state: add chelated traces.",
        noteBanana:
          "Use 1–2 tbsp per gallon. Mild organic potassium alternative to hardwood ash tea.",
        noteHalved: "Dose halved by the dilution cap (more than 3 active inputs).",
      },
      mix: {
        nonChlorinated: "Use non-chlorinated water.",
        oneByOne: "Add inputs one by one.",
        tankPh: "Target tank pH 5.5–6.2.",
        guardrails: "Follow the safety guardrails.",
        sprayTiming: "Spray early morning or evening, below 80°F / 27°C.",
        mist: "Mist leaves to drip, including the undersides.",
        foliarCover: "1 gallon covers 500–1,000 sq ft.",
        pourBase: "Pour at the base / feeder root zone.",
        drenchCover: "1 gallon covers 50–100 sq ft, or 1 cup per plant.",
        drySoil: "If the soil is bone dry, water lightly before drenching.",
      },
      warn: {
        nitrogenRemoved:
          "Nitrogen cutoff: do not add fish hydrolysate or FPJ at pre-bloom or fruiting / ripening.",
        nitrogenNone:
          "Nitrogen cutoff: no ammoniacal or nitrate nitrogen (including fish hydrolysate and FPJ) at pre-bloom or fruiting.",
        alkalineAsh:
          "Alkaline soil: hardwood ash tea is blocked. Use fulvic acid and chelated trace minerals.",
        acidBase:
          "Acid/base lock: never combine hardwood ash tea with vinegar extracts (WCA / WCAP).",
        boronCap:
          "Boron cap: maximum 2 borax applications per season. Pre-dissolve borax in hot water.",
        dilution:
          "Dilution cap: if more than 3 active concentrate inputs are used, halve doses so total concentrate stays at or below 1.5–2 tbsp per gallon.",
        chloride:
          "Chloride ban: do not use potassium chloride (muriate of potash) or chlorinated water.",
        tankPh:
          "Tank pH adjust: use vinegar or citric acid only. Do not use phosphoric or sulfuric acid in calcium mixes.",
        calciumPhosphate:
          "Calcium and phosphate: dilute calcium first in half the water, fill to 90%, then add phosphate.",
        ashCaustic:
          "Hardwood ash tea is caustic. Buffer the mix and keep it off foliage until diluted; do not combine with vinegar extracts.",
        bananaMild:
          "Banana peel extract is a mild organic potassium alternative to hardwood ash tea.",
        boraxHot: "Pre-dissolve borax in hot water before adding it to the spray tank.",
      },
      blocked: {
        nitrogen:
          "Nitrogen cutoff: ammoniacal/nitrate nitrogen sources (fish hydrolysate, FPJ) are withheld at pre-bloom and fruiting.",
        ashAlkaline: "Hardwood ash tea is blocked on alkaline soil.",
        acidBaseFired:
          "Acid/base lock fired: vinegar extracts removed from a hardwood ash tea tank.",
        boronCap:
          "Boron season cap reached (2 applications). Borax is omitted and the corrective boron spray is not scheduled.",
      },
      tank: {
        calciumFirst:
          "Ca + P tank order: dilute calcium in 50% water first, fill to 90%, then add phosphate.",
        wcap:
          "WCAP already pairs calcium and phosphate in one extract; still fill the tank 50% first and add the extract slowly.",
      },
      print: {
        title: "Foliar & drench program",
        dateGenerated: "Date generated",
        brixReading: "Brix reading",
        seedlingChecked: "Checked",
        programType: "Program type",
        corrective: "Corrective Program",
        maintenance: "Maintenance Biological Drench",
        cropBenchmarks:
          "(Poor {poor} / Avg {average} / Good {good} / Exc {excellent})",
      },
      note: {
        brixGate:
          "Brix gate: readings at or above Good use the maintenance biological drench. Readings at or below Average use the corrective program. Readings strictly between Average and Good are still below Good, so they stay on the corrective program with the Average 10–14 day schedule.",
        ashLock:
          "Acid/base lock: water-soluble calcium / vinegar extracts are kept out of the hardwood ash tea tank. Apply calcium as a separate mix.",
        acidicCalcium:
          "Acidic soil state: include or maintain water-soluble calcium in the program.",
        alkalineBanana:
          "Alkaline DIY fruiting: banana peel extract replaces hardwood ash tea.",
        calciumPriority:
          "Calcium priority: Poor Brix on acidic soil forces water-soluble calcium regardless of growth stage.",
        boronOverride:
          "Boron cap overrides the corrective spray schedule until the next season.",
        boronUsed: "Boron applications used this season: {count} of {cap}.",
        dilution:
          "Dilution cap: {count} active inputs. Doses halved. Concentrate total after halving is about {total} tbsp per gallon (target ≤ 1.5–2 tbsp).",
        poorFollowup:
          "If Brix fails to rise after 2-3 weekly applications, check soil moisture and address underlying dry soil mineral deficits.",
        twelvePlus:
          "12°+ Brix reaches the insect immunity threshold. This note is informational only. Crop-specific Good still decides maintenance versus corrective.",
        seedlingVeg:
          "Seedling / low leaf area: root drench is forced while leaf area is too small for an efficient foliar spray.",
        seedlingOther:
          "Seedling / low leaf area forces a root drench only in the vegetative stage. Pre-bloom and fruiting corrective programs stay foliar sprays.",
      },
    },
    soil: {
      page: {
        chip: "Soil balancing",
        title: "Balance the soil",
        subtitle:
          "Enter a lab report (Morgan or LaMotte) or a LaMotte DIY kit reading. The engine converts units, checks extraction, ERGS, Ca:Mg and P:K, then recommends calcitic lime or gypsum, soft rock phosphate, and potassium sulfate — never muriate.",
      },
      form: {
        inputMode: "Soil input mode",
        labReport: "Lab report",
        diyKit: "DIY kit (LaMotte STH-14)",
        cropType: "Crop type",
        rowCrop: "Row crops / veg / fruit ({ratio}:1 P:K)",
        forage: "Forage / pasture / hay ({ratio}:1 P:K)",
        recommendationUnits: "Recommendation units",
        extraction: "Extraction",
        morganLab: "Morgan (Lab)",
        mehlich3Unsupported: "Mehlich-3 (not supported)",
        brayUnsupported: "Bray (not supported)",
        olsenUnsupported: "Olsen (not supported)",
        morganTargetsNote:
          "Targets assume Morgan extraction. Mehlich-3, Bray, and Olsen reports use different baselines.",
        inputUnits: "Input units",
        ppmTimesTwo: "ppm (×2 → lbs/acre)",
        pkReportingForm: "P / K Reporting Form",
        oxideOption: "Oxide (P₂O₅ / K₂O)",
        elementalOption: "Elemental (P / K)",
        pkReportingNote:
          "Check your lab report for the correct form. If it lists P or K, choose Elemental. If it lists P₂O₅ or K₂O, choose Oxide.",
        pH: "pH",
        calcium: "Calcium",
        magnesium: "Magnesium",
        phosphate: "Phosphate P₂O₅",
        potash: "Potash K₂O",
        nitrate: "Nitrate NO₃",
        ammonium: "Ammonium NH₄",
        ergsUmhos: "ERGS (µmhos)",
        boronPpm: "Boron (ppm)",
        copperPpm: "Copper (ppm)",
        ironPpm: "Iron (ppm)",
        manganesePpm: "Manganese (ppm)",
        zincPpm: "Zinc (ppm)",
        nutrientWithUnit: "{nutrient} ({unit})",
        traceMinerals: "Trace Minerals (Optional)",
        soilType: "Soil Type",
        standardSoil: "Standard Mineral Soil",
        volcanicSoil: "Volcanic / Light Soil (Trumao)",
        soilTypeNote:
          "Volcanic soils are lighter, so LaMotte ppm readings represent more lbs/acre than standard charts show.",
        ergsSource: "ERGS / Conductivity Source",
        pocketEcPen: "Pocket EC Pen",
        professionalErgs: "Professional ERGS Reading",
        noErgsSkip: "No ERGS Reading (Skip)",
        ecConductivity: "EC (conductivity)",
        ecUnit: "EC unit",
        ergsMicromhos: "ERGS (micromhos)",
        setPhTo: "Set pH to",
        setNutrientTo: "Set {nutrient} to",
        balanceSoil: "Balance soil",
      },
      diy: {
        waterQuality:
          "⚠️ Water Quality: Always use distilled or deionized water for your LaMotte tests. Tap or well water contains minerals that will skew your Calcium and ERGS readings.",
        kitSupport:
          "Supports the LaMotte STH-14 Combination Soil Testing Outfit (Morgan Extract). Other DIY kit brands do not use Morgan extract and are not calibrated for these Reams targets. Choose ppm or lbs/acre for the nutrient readings below.",
        lbsAcreNote:
          "LaMotte kits usually report lbs/acre for a 6-inch sample. If your kit reports ppm, select ppm; the calculator converts at ×2 to lbs/acre.",
        phStrong: "pH:",
        phRest:
          " Measure a 1:5 soil-to-distilled-water slurry with a pH meter or strips.",
        ergsStrong: "ERGS:",
        ergsRest:
          " Optional. Choose an ERGS / conductivity source if you have a meter or a known micromho reading.",
        nutrientsStrong: "Nutrients:",
        nutrientsRest:
          " Use your kit's color chart; enter the midpoint if the color falls between two standards.",
        ecMixNote:
          "Mix 1 part dry soil + 2 parts distilled water, settle 15 min, and test the clear liquid.",
        ecConvertNote:
          "Converted to ERGS micromhos for the engine (1 µmho/cm = 1 µS/cm; TDS ppm uses the 500 scale).",
        notMeasuredNote:
          "ERGS will be recorded as Not Measured. Soluble fertilizer rates are reduced by 50% until you have a conductivity reading.",
        noBoronZinc: "LaMotte STH-14 does not test for Boron or Zinc.",
        resultsBanner:
          "DIY LaMotte reading. Results use the same Reams balancer with extraction fixed to LaMotte and nutrients as lbs/acre. DIY results are directional — best for tracking trends and what-if planning; use a lab RBTI report for a definitive baseline.",
        measureBrix: "Measure plant Brix →",
      },
      errors: {
        phRange: "pH must be a number between 0 and 14.",
        magnesiumRequired:
          "Magnesium is required for DIY kit readings (Ca:Mg / lime rules).",
        calciumPhosphateRequired: "Calcium and phosphate are required.",
        ergsReading: "Enter an ERGS reading of zero or greater.",
        conductivityReading: "Enter a conductivity reading of zero or greater.",
        nutrientsNonNegative: "Nutrient values must be zero or greater.",
      },
      result: {
        print: "Print report / Save as PDF",
        printTip:
          'Tip: Uncheck "Headers and footers" in your print dialog for a clean PDF.',
        extractionWarningTitle: "Extraction warning:",
        extractionWarningBody:
          " Reams targets are calibrated for Morgan/LaMotte only. Mehlich-3, Bray, and Olsen results will mislead amendment rates.",
        energyRatios: "Energy & ratios",
        notMeasured: "Not Measured",
        ergsZone: "ERGS · {zone}",
        ergsOptimal: "optimal",
        ergsLowEnergy: "low energy",
        ergsElevated: "elevated",
        ergsSaltToxicity: "salt toxicity",
        targetPk: "Target P:K",
        no3Nh4: "NO₃:NH₄",
        targetNo3Nh4: "Target 1:1",
        dolomiticLime: "Dolomitic lime",
        allowed: "Allowed",
        allowedEpsomPreferred: "Allowed — Epsom salts preferred for Mg",
        forbidden: "Forbidden",
        deficits: "Deficits (lbs/acre)",
        amendments: "Amendments ({unit})",
        amendmentsUnitAcre: "lbs/acre",
        amendmentsUnitGarden: "lbs/1,000 sq ft",
        amendmentsUnitKgHa: "kg/ha",
        amendmentsUnitKg100: "kg/100 m²",
        noAmendments: "No mineral amendments recommended for this reading.",
        seeFoliarDrench:
          "For liquid drenches and foliar sprays, see the Foliar & Drench tab.",
        applyGarden: "Apply {amount} lbs / 1,000 sq ft",
        applyAcre: "Apply {amount} lbs/acre",
        applyKgHa: "Apply {amount} kg/ha",
        applyKg100: "Apply {amount} kg/100 m²",
        followUp: " (+{amount} follow-up)",
        followUpAcre: ", +{amount} follow-up",
        altAcre: "({amount} lbs/acre{followUp})",
        altGarden: "({amount} lbs / 1,000 sq ft{followUp})",
        altKgHa: "({amount} kg/ha{followUp})",
        epsomRemainingBalance:
          "Remaining balance: {lbsPerAcre} lbs/acre ({lbsPer1000SqFt} lbs/1,000 sq ft) — apply in capped doses of max 10 lbs/1,000 sq ft per application.",
        epsomRemainingBalanceUnits:
          "Remaining balance: {primary} ({alternate}) — apply in capped doses of max 10 lbs/1,000 sq ft per application.",
        traceAmendments: "Trace Amendments",
        alerts: "Alerts",
      },
      whatIf: {
        title: "What-If Simulator",
        planningNote:
          "This is your planning sandbox. The sliders start at the recommended amounts. Drag them to see how applying more or less of each amendment will change your soil's Ca:Mg and P:K ratios before you buy or spread a single pound.",
        noSliders:
          "No calcitic lime, gypsum, soft rock phosphate, or potassium sulfate is recommended for this reading.",
        current: "Current:",
        afterAmendment: "After amendment:",
        ratioLine: "{currentLabel} {current} → {afterLabel} {after}",
      },
      severity: {
        info: "info",
        warning: "warning",
        critical: "critical",
      },
      print: {
        title: "Soil balancing report",
        dateGenerated: "Date generated",
        sampleSource: "Sample source",
        cropType: "Crop type",
        extractionMethod: "Extraction method",
        inputUnits: "Input units",
        labSource: "Lab — {extraction}",
        diySource: "LaMotte DIY kit",
        submittedInputs: "Submitted inputs",
        parameter: "Parameter",
        value: "Value",
        unit: "Unit",
        energyRatios: "Energy and ratios",
        ergsZoneLine: "ERGS zone: {zone}. {message}",
        phosphateP2o5: "Phosphate P2O5",
        potashK2o: "Potash K2O",
        nitrateNo3: "Nitrate NO3",
        ammoniumNh4: "Ammonium NH4",
        convertedValues: "Converted values (lbs/acre)",
        targets: "Targets",
        target: "Target",
        deficits: "Deficits (lbs/acre)",
        deficit: "Deficit",
        amendments: "Amendments ({unit})",
        noAmendments: "No mineral amendments recommended for this reading.",
        apply: "Apply {primary} ({alternate}).",
        followUpApply: "Follow-up: Apply {primary} ({alternate}).",
        epsomRemainingBalance:
          "Remaining balance: {lbsPerAcre} lbs/acre ({lbsPer1000SqFt} lbs/1,000 sq ft) — apply in capped doses of max 10 lbs/1,000 sq ft per application.",
        epsomRemainingBalanceUnits:
          "Remaining balance: {primary} ({alternate}) — apply in capped doses of max 10 lbs/1,000 sq ft per application.",
        amountLbsAcre: "{amount} lbs/acre",
        amountGarden: "{amount} lbs/1,000 sq ft",
        amountKgHa: "{amount} kg/ha",
        amountKg100: "{amount} kg/100 m²",
        magnesiumRange: "{min}–{max} lbs/acre",
        magnesiumDynamic: "Ca/7 = {amount} lbs/acre",
        magnesiumFixedTarget: "{amount} lbs/acre",
        lbsAcreSuffix: "{amount} lbs/acre",
      },
      engine: {
        ergs: {
          lowEnergy:
            "Low Energy / Mineral Starvation — prioritize mineral inputs plus carbon/humates.",
          optimal: "Optimal RBTI Zone — ideal electromagnetic energy release.",
          elevated:
            "Elevated Conductivity — reduce soluble salt fertilizers; favor slow-release minerals.",
          saltToxicity:
            "Salt / Fertilizer Toxicity Alert — Stop all soluble mineral/fertilizer applications immediately; flush with irrigation, humates, and microbial cover.",
          notMeasured: "Not Measured",
          notMeasuredRates:
            "ERGS not measured. Soluble fertilizer rates are reduced by 50%.",
        },
        product: {
          softRockPhosphate: "Soft Rock Phosphate (Colloidal Phosphate)",
          calciticLime: "High-Calcium Limestone (Calcitic Lime)",
          gypsum: "Gypsum (Calcium Sulfate)",
          potassiumSulfate: "Potassium Sulfate (0-0-50)",
          calciumNitrate: "Calcium Nitrate (15.5-0-0)",
          ammoniumSulfate: "Ammonium Sulfate",
          epsomSalts: "Epsom Salts (Magnesium Sulfate)",
          solubor: "Solubor",
          copperSulfate: "Copper Sulfate",
          ferrousSulfate: "Ferrous Sulfate",
          manganeseSulfate: "Manganese Sulfate",
          zincSulfate: "Zinc Sulfate (Monohydrate)",
        },
        element: {
          boron: "Boron",
          copper: "Copper",
          iron: "Iron",
          manganese: "Manganese",
          zinc: "Zinc",
          calcium: "Calcium",
          phosphorus: "Phosphorus",
        },
        crop: {
          forage: "forage",
          rowCrop: "row crop",
          forageFramework: "forage 4:1",
          rowCropFramework: "row crop 2:1",
          foragePk: "4:1 forage",
          rowCropPk: "2:1 row crop",
        },
        warn: {
          extractionUnsupported:
            "Mehlich-3, Bray, and Olsen results are not calibrated to Reams/Morgan targets. Use Morgan (lab) or LaMotte (DIY) extraction only.",
          lamotteNote:
            "LaMotte kit values accepted. Enter as printed; use ppm if your kit reports ppm (converted at ×2 to lbs/acre).",
          phOutOfRange:
            "Soil pH {ph} is outside the acceptable RBTI window ({min}–{max}; ideal {ideal}).",
          dolomitic:
            "Do not use Dolomitic Lime. Magnesium is already adequate or Ca:Mg is tight (< 6.5). Excess magnesium tightens soil and blocks calcium uptake. Prefer high-calcium limestone or gypsum as appropriate for pH.",
          caMgRatio:
            "Ca:Mg ratio is {ratio}:1 (ideal ≈ {ideal}:1).",
          noMuriate:
            "Never apply Potassium Chloride (muriate of potash, 0-0-60). Use Potassium Sulfate (0-0-50), composted manure, or kelp when potash is needed.",
          haltPhosphate:
            "Phosphate deficit detected but soluble/mineral applications are halted due to ERGS salt toxicity. Flush and restore energy before applying soft rock phosphate.",
          haltCalcium:
            "Calcium deficit detected but mineral applications are halted due to ERGS salt toxicity.",
          haltPotash:
            "Potash deficit detected but soluble fertilizers are halted due to ERGS salt toxicity.",
          haltAmmonium:
            "Ammonium deficit detected but soluble fertilizers are halted due to ERGS salt toxicity.",
          haltNitrate:
            "Nitrate deficit detected but soluble fertilizers are halted due to ERGS salt toxicity.",
          haltMagnesium:
            "Magnesium deficit detected but soluble fertilizers are halted due to ERGS salt toxicity.",
          pkBlocksK:
            "Potash is below the {framework} P:K framework, but current phosphate cannot support more K₂O without breaking the ratio.",
          ammoniumCap:
            "Calculated deficit exceeds safe limits. Apply in split doses over multiple weeks.",
          calciumNitrateCap:
            "Calculated calcium nitrate rate exceeds the safe per-application limit. Apply in split doses over multiple weeks.",
          softRockCap:
            "Soft rock phosphate exceeds the {cap} lbs/acre per-season cap. Apply the listed amount this season; spread the remainder over subsequent seasons.",
          epsomCap:
            "Epsom salts capped at {capAcre} lbs/acre per season ({capGarden} lbs/1,000 sq ft per application). Apply the listed amount this season in capped doses; carry the remainder to next season.",
          epsomSuppressedLowCa:
            "Calcium is below 2,000 lbs/acre. Epsom salts are withheld so Ca:Mg would not fall below {warn}:1 — raise calcium first.",
          epsomCappedLowCa:
            "Calcium is below 2,000 lbs/acre. Epsom salts are limited so projected Ca:Mg stays at or above {warn}:1 — finish raising calcium before more magnesium.",
          pkRatioLowFavorP:
            "P₂O₅:K₂O ratio is {ratio}:1 — below the {target}:1 {crop} target. Favor phosphate before potash.",
          pkRatioLowExcessK:
            "P₂O₅:K₂O ratio is {ratio}:1 — below target. Phosphorus is adequate but Potassium is excessive. Do not add phosphate; reduce potassium inputs.",
          caMgTight:
            "Ca:Mg is {ratio}:1, below the {ideal}:1 target. Magnesium amendments, including Epsom salt and dolomitic lime, are withheld. Raise calcium with high-calcium lime or gypsum to widen the ratio.",
        },
        split: {
          seasonFollowUp:
            "Apply {thisSeason} lbs/acre this season (cap {cap} lbs/acre per season); apply the remaining {followUp} lbs/acre over {seasons} subsequent seasons.",
          applicationFollowUp:
            "Apply {cap} lbs/acre per application; apply the remaining {followUp} lbs/acre as follow-up application(s), respecting the {cap} lbs/acre per-application cap.",
          epsomFollowUp:
            "Apply {thisSeason} lbs/acre this season as {applications} applications of max {perAppGarden} lbs/1,000 sq ft; carry the remaining {followUp} lbs/acre to next season.",
        },
        reason: {
          softRock:
            "Supply {deficit} lbs/acre P₂O₅ deficit (≈{pct}% total P₂O₅). Secondary Ca credit applied to lime/gypsum.",
          calciticTight:
            "Ca:Mg is {ratio}:1 (below {ideal}:1). Raise calcium to {target} lbs/acre with calcitic lime (≈{pct}% Ca) to widen the ratio. Cap {cap} lbs/acre per season.",
          calciticPh:
            "pH {ph} < {ideal}: raise calcium with calcitic lime (≈{pct}% Ca). Cap {cap} lbs/acre per season.",
          gypsumTight:
            "Ca:Mg is {ratio}:1 (below {ideal}:1). Add calcium to {target} lbs/acre with gypsum (≈{pct}% Ca) to widen the ratio. Cap {cap} lbs/acre per season.",
          gypsumPh:
            "pH {ph} ≥ {ideal}: add calcium without raising pH further (≈{pct}% Ca). Cap {cap} lbs/acre per season.",
          potash:
            "Supply {deficit} lbs/acre K₂O toward {pk} P:K target. Never use muriate of potash.",
          calciumNitrate:
            "pH {ph} < {minPh}: do not apply acidifying ammonium sulfate. Supply {deficit} lbs/acre NH₄ deficit with calcium nitrate (≈{pct}% N). NH₄⁺ (cation) drives vegetative/leaf/stem growth.",
          calciumNitrateNo3:
            "Supplies {deficit} lbs/acre NO₃ deficit (≈{no3Pct}% NO₃-N, {caPct}% Ca). Anionic nitrate (NO₃⁻) drives reproductive/fruiting energy.",
          ammoniumSulfate:
            "Supply {deficit} lbs/acre NH₄ deficit with ammonium sulfate (≈{pct}% N). Cap {cap} lbs/acre per application. NH₄⁺ (cation) drives vegetative/leaf/stem growth.",
          epsomSalts:
            "Supplies {deficit} lbs/acre Mg deficit toward {ideal}:1 Ca:Mg (≈{pct}% Mg).",
          unmeasuredSoluble:
            "{reason} Rate reduced 50% because ERGS was not measured.",
        },
        trace: {
          deferMacrosAndErgs:
            "Trace minerals deferred. Stabilize primary macros ({macros}) and ERGS first.",
          deferMacros:
            "Trace minerals deferred. Stabilize primary macros ({macros}) first.",
          deferErgs: "Trace minerals deferred. Stabilize ERGS first.",
          instruction:
            "Apply {productLbs} lbs/acre of {product} to supply {elementLbs} lbs/acre of {element}.",
          highPhIron:
            "High pH locks up soil Iron. Do not apply Iron Sulfate to soil. Apply chelated Iron (Fe-EDDHA) as a foliar spray, or acidify the soil with elemental sulfur before applying Iron.",
        },
      },
    },
  },
  es: {
    nav: {
      home: "Inicio",
      soil: "Suelo",
      brix: "Brix",
      foliar: "Foliar y Riego",
    },
    home: {
      chip: "Método Reams / Morgan",
      title: "High Brix Calc",
      subtitle:
        "Calculadora biológica y de equilibrio de suelo High-Brix (método Reams / Morgan) — convierte resultados Morgan o LaMotte en guía de enmiendas, objetivos de °Brix de la planta y consejo foliar y de riego.",
      ctaSoil: "Equilibrar suelo",
      ctaBrix: "Brix de la planta",
      ctaFoliar: "Foliar y riego",
      toolsTitle: "Tres herramientas de campo",
      toolsSubtitle:
        "Funciona en tu teléfono y computadora. Una calculadora para equilibrio de suelo, objetivos de °Brix de la planta y consejo foliar y de riego.",
      soilTitle: "Equilibrio del suelo",
      soilBody:
        "Ingresa resultados Morgan o LaMotte para relaciones, ERGS y dosis de enmiendas.",
      brixTitle: "Brix de la planta",
      brixBody:
        "Busca objetivos de °Brix Pobre / Prom. / Bueno / Excelente, con inmunidad a insectos a 12°.",
      foliarTitle: "Foliar y riego",
      foliarBody:
        "Combina el Brix de savia y la etapa de crecimiento con un riego de mantenimiento o una mezcla foliar correctiva con salvaguardas de seguridad.",
    },
    brix: {
      page: {
        chip: "Referencia de Brix por cultivo",
        title: "Objetivos de refractómetro",
        subtitle:
          "Los 58 cultivos Carey Reams con lecturas de savia Pobre / Promedio / Bueno / Excelente. Marca todo lo que esté en o sobre 12 °Brix como umbral de inmunidad a insectos.",
      },
      searchLabel: "Buscar cultivos",
      searchPlaceholder: "Manzanas, alfalfa, hortalizas…",
      intro:
        "Referencias Carey Reams de °Brix por refractómetro para 58 cultivos (Frutas / Hortalizas / Pastos). Las lecturas en o sobre {threshold} °Brix marcan el umbral de inmunidad a insectos.",
      noMatch: "Ningún cultivo coincide.",
      showing: "Mostrando {shown} de {total} cultivos Reams.",
      insectNote: "≥{threshold} °Brix — umbral de inmunidad a insectos",
      categories: {
        fruits: "Frutas",
        vegetables: "Hortalizas",
        grasses: "Pastos",
      },
      tiers: {
        poor: "Pobre",
        average: "Promedio",
        good: "Bueno",
        excellent: "Excelente",
        avgShort: "Prom.",
        excShort: "Exc.",
      },
      headers: {
        crop: "Cultivo",
        poor: "Pobre",
        average: "Promedio",
        good: "Bueno",
        excellent: "Excelente",
      },
      grader: {
        title: "Calificador interactivo de Brix",
        crop: "Cultivo",
        brix: "Lectura de °Brix de savia",
        brixHint: "Ingresa 0–40 °Bx. Se aceptan decimales con coma (p. ej. 10,5).",
        emptyPrompt:
          "Ingresa una lectura de °Brix para ver el nivel, el progreso y la guía de presión de plagas.",
        invalid:
          "Ingresa una lectura de °Brix válida entre 0 y 40 (solo números).",
        cropCategoryGroup: "Categoría general de cultivo",
        cropTableGroup: "Tabla Reams de 58 cultivos",
        progressAria: "Progreso de Brix respecto a los umbrales del cultivo",
        markerPoor: "Pobre",
        markerAvg: "Prom.",
        markerGood: "Bueno",
        markerExc: "Exc.",
        pestLabel: "Presión de plagas",
        readingSummary:
          "{value} °Bx · umbral de inmunidad a insectos de {threshold} °Bx",
      },
      pest: {
        elevated:
          "Por debajo del objetivo del cultivo ({good} °Bx) y por debajo del umbral de inmunidad a insectos de 12 °Bx: Vulnerabilidad elevada a insectos chupadores/picadores y presión fúngica.",
        moderate_floor_met:
          "Cumple el umbral de inmunidad a insectos de 12 °Bx pero sigue por debajo del objetivo del cultivo ({good} °Bx): Resistencia moderada a plagas; continúa aumentando la densidad de azúcares.",
        moderate_target_met:
          "En o por encima del objetivo del cultivo ({good} °Bx) pero por debajo del umbral de inmunidad a insectos de 12 °Bx: Buen vigor vegetal; los insectos masticadores aún pueden alimentarse hasta 12+ °Bx.",
        low_pressure:
          "En o por encima del objetivo del cultivo ({good} °Bx) y del umbral de inmunidad a insectos de 12 °Bx: Azúcares complejos y proteínas completas disuaden significativamente la alimentación de insectos.",
      },
      lineQuality: {
        title: "Intérprete de calidad de línea",
        subtitle:
          "Guía clásica de High Brix a partir de la línea de sombra del refractómetro — no es una medición de laboratorio.",
        unsure: "No estoy seguro — elige una apariencia si puedes verla.",
        sharp:
          "Línea nítida: Indica menor densidad mineral/calcio — azúcares simples y aguados.",
        fuzzy:
          "Línea borrosa / difusa: Indicador clásico de High Brix de azúcares complejos e integración de calcio/minerales.",
        optionUnsure: "No estoy seguro",
        optionSharp: "Nítida",
        optionFuzzy: "Borrosa / Difusa",
        caveat:
          "Verifica que el prisma esté limpio y la savia reposada/filtrada — las partículas o la savia turbia pueden simular una línea borrosa.",
      },
      checklist: {
        title: "Antes de medir",
        calibrate: "Calibra a 0 con agua destilada.",
        clean: "Limpia y seca el prisma.",
        sample: "Muestra la hoja madura más reciente.",
        sameTime: "Prueba a la misma hora del día (pico 12:00–15:00).",
        avoidRain: "Evita probar justo después de lluvia o riego.",
        median: "Toma 2–3 gotas y lee la mediana.",
      },
      handoff: {
        corrective: "Generar programa foliar/de riego correctivo →",
        maintenance: "Generar programa de riego de mantenimiento →",
      },
      history: {
        title: "Historial de Brix (solo en este navegador)",
        localBadge: "Se guarda solo en este navegador.",
        empty:
          "Aún no hay lecturas guardadas. Usa Añadir rápido para registrar un °Brix.",
        quickAdd: "Añadir rápido",
        crop: "Cultivo",
        brix: "Lectura de °Brix",
        brixHint: "Ingresa 0–40 °Bx. Se aceptan decimales con coma (p. ej. 10,5).",
        lineQuality: "Calidad de línea",
        tag: "Etiqueta",
        tags: {
          baseline: "Línea base",
          pre_foliar: "Pre-foliar",
          post_foliar_24_48h: "Post-foliar (24–48 h)",
        },
        optionalMeta: "Notas opcionales",
        meta: {
          timeOfDay: "Hora del día",
          leafPosition: "Posición de la hoja",
          notes: "Notas",
        },
        save: "Guardar lectura",
        delete: "Eliminar",
        clearAll: "Borrar todo",
        clearConfirm:
          "¿Borrar todo el historial de Brix de este navegador? Esta acción no se puede deshacer.",
        exportJson: "Exportar JSON",
        exportCsv: "Exportar CSV",
        reminder: "Volver a medir en 24–48 h",
        delta: "{from} → {to} °Bx ({delta})",
        invalidBrix:
          "Ingresa una lectura de °Brix válida entre 0 y 40 (solo números).",
      },
    },
    cropNames: {
      Apples: "Manzanas",
      Avocados: "Aguacates",
      Bananas: "Plátanos",
      Blueberries: "Arándanos",
      Cantaloupe: "Cantalupo",
      Casaba: "Melón casaba",
      Cherries: "Cerezas",
      Coconut: "Coco",
      Grapes: "Uvas",
      Grapefruit: "Pomelo",
      Honeydew: "Melón honeydew",
      Kumquat: "Kumquat",
      Lemons: "Limones",
      Limes: "Limas",
      Mangos: "Mangos",
      Oranges: "Naranjas",
      Papayas: "Papayas",
      Peaches: "Duraznos",
      Pears: "Peras",
      Pineapple: "Piña",
      Raisins: "Pasas",
      Raspberries: "Frambuesas",
      Strawberries: "Fresas",
      Tomatoes: "Tomates",
      Watermelons: "Sandías",
      Alfalfa: "Alfalfa",
      "Pasture Grains": "Granos de pastura",
      Sorghum: "Sorgo",
      Asparagus: "Espárragos",
      Beets: "Remolachas",
      "Bell Peppers": "Pimientos",
      Broccoli: "Brócoli",
      Cabbage: "Repollo",
      Carrots: "Zanahorias",
      Cauliflower: "Coliflor",
      Celery: "Apio",
      "Corn Stalks": "Tallos de maíz",
      "Corn (Young)": "Maíz (joven)",
      "Cow Peas": "Caupí",
      Cucumbers: "Pepinos",
      Endives: "Endivias",
      "English Peas": "Arvejas inglesas",
      Escarole: "Escarola",
      "Field Peas": "Arvejas de campo",
      "Green Beans": "Porotos verdes",
      "Hot Peppers": "Ajíes",
      Kohlrabi: "Colirrábano",
      Lettuce: "Lechuga",
      Onions: "Cebollas",
      Parsley: "Perejil",
      Peanuts: "Maní",
      Potatoes: "Papas",
      "Potatoes, Sweet": "Camotes",
      Romaine: "Lechuga romana",
      Rutabagas: "Rutabagas",
      Squash: "Zapallo",
      "Sweet Corn": "Maíz dulce",
      Turnips: "Nabos",
    },
    foliar: {
      page: {
        chip: "Programa Foliar y de Riego",
        title: "Programa Foliar y de Riego",
        subtitle:
          "Compara el °Brix de la savia con la tabla de cultivos Reams o una categoría general, y sigue un riego de mantenimiento al pie o una mezcla correctiva foliar o de riego con las salvaguardas de seguridad RBTI. Usa insumos comerciales listos o extractos caseros (DIY), sin marcas propietarias.",
      },
      howTo: {
        summary: "Cómo usar el Programa Foliar y de Riego",
        needTitle: "Qué necesitas",
        cropStrong: "Cultivo",
        cropRest:
          " — elige un cultivo de la tabla Reams, o una Categoría general si la planta no está en la lista.",
        brixStrong: "°Brix de savia",
        brixRest:
          " — obligatorio. El programa queda en blanco hasta que ingreses una lectura numérica.",
        stageStrong: "Etapa de crecimiento",
        stageRest:
          " — vegetativo, transición o fructificación. La opción plántula / poca área foliar aparece solo en crecimiento vegetativo.",
        soilStrong: "Estado del suelo",
        soilRest:
          " — equilibrado, ácido, alcalino o desconocido. Si acabas de balancear un informe de suelo en esta pestaña del navegador, el pH puede completar este campo.",
        modeStrong: "Modo de insumos",
        modeRest: " — concentrados comerciales listos, o extractos caseros (DIY).",
        getTitle: "Qué obtienes",
        getBody:
          "Un riego de mantenimiento al pie cuando el Brix está en Bueno o más alto, o una mezcla correctiva cuando el Brix está bajo Bueno, con un motivo en lenguaje simple, cobertura, calendario, orden del tanque y advertencias de seguridad.",
        notTitle: "No reemplaza un análisis de suelo",
        notBody:
          "Este programa usa el Brix de savia y una elección opcional del estado del suelo. No toma ERGS ni déficits minerales. Para dosis de cal, yeso, fosfato y potasa, usa Equilibrio del suelo.",
      },
      diyHowTo: {
        summary: "Cómo preparar los extractos caseros",
        wcaTitle: "Calcio hidrosoluble (WCA)",
        wcaSteps:
          "Tritura cáscaras de huevo limpias, cúbrelas con vinagre blanco en un frasco (va a efervescer), deja reposar 24–48 horas hasta que deje de burbujear y cuela; diluye antes de usar (aprox. 1–2 cdta de extracto colado por galón).",
        wcapTitle: "Fosfato de calcio hidrosoluble (WCAP)",
        wcapSteps:
          "Carboniza huesos (parrilla u horno hasta que queden negros/carbonizados, no ceniza gris), tritura o pulveriza, cubre con vinagre blanco, deja reposar 2–4 semanas hasta que deje de efervescer y cuela; usa ~1 cdta por galón.",
        fpjTitle: "Jugo de planta fermentado (FPJ)",
        fpjSteps:
          "Pica brotes u hojas de plantas de crecimiento rápido, mezcla 1:1 en peso con azúcar morena, empaca en un frasco, fermenta 5–7 días y cuela el líquido.",
        compostTitle: "Extracto / lixiviado de compost",
        compostSteps:
          "Remoja compost maduro en agua no clorada (aprox. 1 parte de compost por 5–10 partes de agua) de unas horas a 24 h, revuelve de vez en cuando y cuela. Se puede sustituir por humus de lombriz.",
        bananaTitle: "Extracto de cáscara de plátano",
        bananaSteps:
          "Remoja cáscaras de plátano picadas en agua no clorada 24–48 h (o fermenta ligeramente con un poco de melaza) y cuela.",
        ashTitle: "Té de ceniza de madera dura",
        ashSteps:
          "Remoja ceniza limpia de madera dura en agua (aprox. 1 taza de ceniza por 1 gal), revuelve, deja asentar y cuela con un paño fino. Cáustico/alcalino (pH ~10–12). Manéjalo con cuidado, nunca lo mezcles con extractos de vinagre en concentrado, y ajusta el pH final del tanque a 5.5–6.2.",
      },
      form: {
        inputMode: "Modo de insumos",
        commercial: "Comercial",
        homemade: "Casero (DIY)",
        growthStage: "Etapa de crecimiento",
        vegetative: "Vegetativo",
        transition: "Transición",
        fruiting: "Fructificación",
        seedling: "Plántula / poca área foliar",
        seedlingHelper:
          "Úsalo en plántulas o plantas muy pequeñas con poca área foliar. Fuerza un riego al pie durante el crecimiento vegetativo.",
        crop: "Cultivo",
        cropCategoryGroup: "Categoría general de cultivo",
        cropTableGroup: "Tabla Reams de 58 cultivos",
        cropCategories: {
          leafy_greens_brassicas: "Hortalizas de hoja y crucíferas",
          fruiting_veg_melons: "Hortalizas de fruto y melones",
          root_crops_tubers: "Raíces y tubérculos",
          tree_fruit_berries: "Frutales y bayas",
          grains_legumes: "Granos y legumbres",
        },
        brix: "Lectura de Brix (obligatoria)",
        brixHelper: "Si queda en blanco, no se genera un programa.",
        brixError:
          "Ingresa una lectura numérica de Brix antes de generar un programa.",
        soilState: "Estado del suelo",
        unknown: "Desconocido",
        balanced: "Equilibrado",
        acidic: "Ácido",
        alkaline: "Alcalino",
        soilHelper:
          "Valor manual por defecto. El llenado opcional de pH usa <6.2 ácido, 6.2–6.8 equilibrado, >6.8 alcalino.",
        activeReport: "pH del informe de suelo activo en esta pestaña:",
        autoFilled: " — estado del suelo llenado desde ese pH.",
        fillFromPh: "Llenar estado del suelo desde el pH del informe",
        noActiveReport:
          "No hay un informe de suelo activo en esta pestaña. Balancea un informe de suelo primero si quieres el llenado opcional de pH.",
        boron: "Aplicaciones de boro esta temporada",
        boronHelper:
          "El tope es 2. En 2, se omite el bórax y no se programa la aspersión de boro.",
        generate: "Generar programa foliar y de riego",
      },
      result: {
        program: "Programa",
        badgeFoliar: "ASPERSIÓN FOLIAR",
        badgeDrench: "RIEGO AL PIE",
        corrective: "Programa Correctivo",
        maintenance: "Riego Biológico de Mantenimiento",
        tier: "Nivel",
        poor: "Pobre",
        average: "Promedio",
        good: "Bueno",
        excellent: "Excelente",
        cropAt:
          "{crop} a {brix} °Brix (Pobre {poor} / Prom. {average} / Bueno {good} / Exc. {excellent}).",
        print: "Imprimir programa / Guardar como PDF",
        printTip:
          "Consejo: desmarca \"Encabezados y pies de página\" en el diálogo de impresión para un PDF limpio.",
        recipe: "Receta por 1 gal",
        nonChlorinated: "Agua no clorada.",
        diyInputs: "Insumos caseros (DIY).",
        commercialInputs: "Insumos comerciales.",
        mixApply: "Cómo mezclar y aplicar",
        mixFoliar: "Entrega por aspersión foliar para este programa.",
        mixDrench: "Entrega por riego al pie para este programa.",
        tankOrder: "Orden del tanque",
        blocked: "Insumos bloqueados",
        warnings: "Advertencias de seguridad",
        notes: "Notas",
      },
      reason: {
        maintenance:
          "Brix {reading} alcanza o supera Bueno ({good}) para {crop} → Riego Biológico de Mantenimiento (Riego al pie).",
        belowGood:
          "Brix {reading} está bajo Bueno ({good}) para {crop} → Programa Correctivo (calendario de 10–14 días).",
        atOrBelowAverage:
          "Brix {reading} está en/bajo Promedio → Programa Correctivo (calendario de 7 días hasta 3 semanas).",
        methodMaintenance: "Método de aplicación: RIEGO AL PIE (mantenimiento)",
        methodSeedling:
          "Método de aplicación: RIEGO AL PIE (plántula / poca área foliar)",
        methodFoliar:
          "Método de aplicación: ASPERSIÓN FOLIAR (correctivo, área foliar establecida)",
      },
      schedule: {
        maintenance:
          "Riego de mantenimiento cada 14–21 días, o después de lluvia fuerte.",
        boronPaused:
          "Calendario correctivo pausado por boro: se alcanzó el tope de 2 aplicaciones de la temporada. Vuelve a medir el Brix y continúa el resto de la mezcla correctiva sin bórax.",
        poor:
          "Brix Pobre: aplica cada 7 días hasta 3 semanas. Vuelve a medir 24–48 horas después de cada aplicación.",
        average:
          "Brix Promedio (incluye lecturas estrictamente entre Promedio y Bueno): aplica cada 10–14 días. Vuelve a medir 24–48 horas después de la aspersión. Cambia al riego de mantenimiento cuando el Brix llegue a Bueno.",
      },
      coverage: {
        foliar:
          "Foliar: 1 gal cubre 500–1,000 pies². Aspersión hasta goteo en las hojas.",
        drench:
          "Riego al pie: 1 gal cubre 50–100 pies², o 1 taza por planta, a la misma concentración 1× por galón.",
      },
      recipe: {
        shared:
          "La misma receta de 1 gal sirve para aspersión foliar y riego al pie. Solo cambian el método de entrega y la cobertura.",
        compostTea: "Té de compost / humus de lombriz",
        liquidKelp: "Alga líquida (kelp)",
        humicAcid: "Ácido húmico",
        compostExtract: "Extracto de compost",
        molasses: "Melaza de caña (blackstrap)",
        diluteFpj: "Jugo de planta fermentado diluido (FPJ)",
        waterSolubleCalcium: "Calcio hidrosoluble",
        fishHydrolysate: "Hidrolizado de pescado en frío",
        wca: "Calcio hidrosoluble (WCA)",
        fpj: "Jugo de planta fermentado (FPJ)",
        liquidPhosphate: "Fosfato líquido",
        borax: "Bórax prediluido",
        wcap: "Fosfato de calcio hidrosoluble (WCAP)",
        potassiumOrKelp: "Sulfato de potasio soluble o alga líquida (kelp)",
        unsulfuredMolasses: "Melaza de caña sin azufre",
        ashTea: "Té de ceniza de madera dura",
        fulvicAcid: "Ácido fúlvico",
        chelatedTraces: "Minerales traza quelatados",
        bananaPeel: "Extracto de cáscara de plátano (potasio orgánico suave)",
        noteWcaDose: "Usa 1–2 cdta por galón.",
        noteFpjDose: "Usa 1–2 cdta por galón.",
        noteBorax: "Disuelve el bórax en agua caliente antes de que entre al tanque.",
        noteAsh:
          "Usa 1–2 cda por galón. Cáustico; ajusta el pH antes del contacto con el follaje.",
        noteFulvic:
          "Estado de suelo alcalino: agrega ácido fúlvico como portador de minerales.",
        noteTraces: "Estado de suelo alcalino: agrega trazas quelatadas.",
        noteBanana:
          "Usa 1–2 cda por galón. Alternativa de potasio orgánico suave al té de ceniza de madera dura.",
        noteHalved:
          "Dosis reducida a la mitad por el tope de dilución (más de 3 insumos activos).",
      },
      mix: {
        nonChlorinated: "Usa agua no clorada.",
        oneByOne: "Agrega los insumos uno por uno.",
        tankPh: "pH objetivo del tanque 5.5–6.2.",
        guardrails: "Sigue las salvaguardas de seguridad.",
        sprayTiming: "Aspersión temprano en la mañana o al atardecer, bajo 80°F / 27°C.",
        mist: "Aspersión hasta goteo, incluyendo el envés de las hojas.",
        foliarCover: "1 gal cubre 500–1,000 pies².",
        pourBase: "Vierte en la base / zona de raíces alimentadoras.",
        drenchCover: "1 gal cubre 50–100 pies², o 1 taza por planta.",
        drySoil: "Si el suelo está muy seco, riega ligeramente antes del riego al pie.",
      },
      warn: {
        nitrogenRemoved:
          "Corte de nitrógeno: no agregues hidrolizado de pescado ni FPJ en transición o fructificación.",
        nitrogenNone:
          "Corte de nitrógeno: sin nitrógeno amoniacal ni nítrico (incluye hidrolizado de pescado y FPJ) en transición o fructificación.",
        alkalineAsh:
          "Suelo alcalino: el té de ceniza de madera dura está bloqueado. Usa ácido fúlvico y minerales traza quelatados.",
        acidBase:
          "Bloqueo ácido/base: nunca combines té de ceniza de madera dura con extractos de vinagre (WCA / WCAP).",
        boronCap:
          "Tope de boro: máximo 2 aplicaciones de bórax por temporada. Prediluye el bórax en agua caliente.",
        dilution:
          "Tope de dilución: si usas más de 3 concentrados activos, reduce las dosis a la mitad para que el concentrado total quede en o bajo 1.5–2 cda por galón.",
        chloride:
          "Prohibición de cloruro: no uses cloruro de potasio (muriato de potasa) ni agua clorada.",
        tankPh:
          "Ajuste de pH del tanque: usa solo vinagre o ácido cítrico. No uses ácido fosfórico ni sulfúrico en mezclas de calcio.",
        calciumPhosphate:
          "Calcio y fosfato: diluye primero el calcio en la mitad del agua, llena al 90% y luego agrega el fosfato.",
        ashCaustic:
          "El té de ceniza de madera dura es cáustico. Ajusta la mezcla y mantenla fuera del follaje hasta diluirla; no la combines con extractos de vinagre.",
        bananaMild:
          "El extracto de cáscara de plátano es una alternativa de potasio orgánico suave al té de ceniza de madera dura.",
        boraxHot: "Prediluye el bórax en agua caliente antes de agregarlo al tanque de aspersión.",
      },
      blocked: {
        nitrogen:
          "Corte de nitrógeno: las fuentes de nitrógeno amoniacal/nítrico (hidrolizado de pescado, FPJ) se retienen en transición y fructificación.",
        ashAlkaline: "El té de ceniza de madera dura está bloqueado en suelo alcalino.",
        acidBaseFired:
          "Bloqueo ácido/base activado: se quitaron los extractos de vinagre de un tanque con té de ceniza de madera dura.",
        boronCap:
          "Tope de boro de la temporada alcanzado (2 aplicaciones). Se omite el bórax y no se programa la aspersión correctiva de boro.",
      },
      tank: {
        calciumFirst:
          "Orden de tanque Ca + P: diluye primero el calcio en 50% de agua, llena al 90% y luego agrega el fosfato.",
        wcap:
          "El WCAP ya junta calcio y fosfato en un solo extracto; igual llena el tanque al 50% primero y agrega el extracto despacio.",
      },
      print: {
        title: "Programa foliar y de riego",
        dateGenerated: "Fecha de generación",
        brixReading: "Lectura de Brix",
        seedlingChecked: "Marcado",
        programType: "Tipo de programa",
        corrective: "Programa Correctivo",
        maintenance: "Riego Biológico de Mantenimiento",
        cropBenchmarks:
          "(Pobre {poor} / Prom. {average} / Bueno {good} / Exc. {excellent})",
      },
      note: {
        brixGate:
          "Umbral de Brix: lecturas en o sobre Bueno usan el riego biológico de mantenimiento. Lecturas en o bajo Promedio usan el programa correctivo. Lecturas estrictamente entre Promedio y Bueno siguen bajo Bueno, así que permanecen en el programa correctivo con el calendario Promedio de 10–14 días.",
        ashLock:
          "Bloqueo ácido/base: el calcio hidrosoluble / extractos de vinagre se mantienen fuera del tanque de té de ceniza de madera dura. Aplica el calcio como mezcla aparte.",
        acidicCalcium:
          "Estado de suelo ácido: incluye o mantén calcio hidrosoluble en el programa.",
        alkalineBanana:
          "Fructificación casera en suelo alcalino: el extracto de cáscara de plátano reemplaza el té de ceniza de madera dura.",
        calciumPriority:
          "Prioridad de calcio: Brix Pobre en suelo ácido obliga calcio hidrosoluble sin importar la etapa de crecimiento.",
        boronOverride:
          "El tope de boro anula el calendario de aspersión correctiva hasta la próxima temporada.",
        boronUsed: "Aplicaciones de boro usadas esta temporada: {count} de {cap}.",
        dilution:
          "Tope de dilución: {count} insumos activos. Dosis a la mitad. El concentrado total después de reducir queda cerca de {total} cda por galón (meta ≤ 1.5–2 cda).",
        poorFollowup:
          "Si el Brix no sube después de 2-3 aplicaciones semanales, revisa la humedad del suelo y atiende déficits minerales de suelo seco.",
        twelvePlus:
          "Brix 12°+ alcanza el umbral de inmunidad a insectos. Esta nota es solo informativa. El Bueno específico del cultivo sigue decidiendo mantenimiento versus correctivo.",
        seedlingVeg:
          "Plántula / poca área foliar: se fuerza el riego al pie mientras el área foliar es demasiado pequeña para una aspersión foliar eficiente.",
        seedlingOther:
          "Plántula / poca área foliar fuerza un riego al pie solo en la etapa vegetativa. Los programas correctivos de transición y fructificación siguen como aspersión foliar.",
      },
    },
    soil: {
      page: {
        chip: "Equilibrio del suelo",
        title: "Equilibra el suelo",
        subtitle:
          "Ingresa un informe de laboratorio (Morgan o LaMotte) o una lectura del kit DIY LaMotte. El motor convierte unidades, revisa la extracción, ERGS, Ca:Mg y P:K, y recomienda cal calcítica o yeso, fosfato de roca blanda y sulfato de potasio — nunca muriato.",
      },
      form: {
        inputMode: "Modo de entrada de suelo",
        labReport: "Informe de laboratorio",
        diyKit: "Kit DIY (LaMotte STH-14)",
        cropType: "Tipo de cultivo",
        rowCrop: "Cultivos en hilera / hortalizas / frutales ({ratio}:1 P:K)",
        forage: "Pastos / pradera / forraje ({ratio}:1 P:K)",
        recommendationUnits: "Unidades de recomendación",
        extraction: "Extracción",
        morganLab: "Morgan (Lab)",
        mehlich3Unsupported: "Mehlich-3 (no compatible)",
        brayUnsupported: "Bray (no compatible)",
        olsenUnsupported: "Olsen (no compatible)",
        morganTargetsNote:
          "Los objetivos asumen extracción Morgan. Los informes Mehlich-3, Bray y Olsen usan bases distintas.",
        inputUnits: "Unidades de entrada",
        ppmTimesTwo: "ppm (×2 → lbs/acre)",
        pkReportingForm: "Forma de reporte P / K",
        oxideOption: "Oxide (P₂O₅ / K₂O)",
        elementalOption: "Elemental (P / K)",
        pkReportingNote:
          "Revisa tu informe de laboratorio para la forma correcta. Si lista P o K, elige Elemental. Si lista P₂O₅ o K₂O, elige Oxide.",
        pH: "pH",
        calcium: "Calcio",
        magnesium: "Magnesio",
        phosphate: "Fosfato P₂O₅",
        potash: "Potasio K₂O",
        nitrate: "Nitrato NO₃",
        ammonium: "Amonio NH₄",
        ergsUmhos: "ERGS (µmhos)",
        boronPpm: "Boro (ppm)",
        copperPpm: "Cobre (ppm)",
        ironPpm: "Hierro (ppm)",
        manganesePpm: "Manganeso (ppm)",
        zincPpm: "Zinc (ppm)",
        nutrientWithUnit: "{nutrient} ({unit})",
        traceMinerals: "Minerales traza (Opcional)",
        soilType: "Tipo de suelo",
        standardSoil: "Suelo mineral estándar",
        volcanicSoil: "Suelo volcánico / liviano (Trumao)",
        soilTypeNote:
          "Los suelos volcánicos son más livianos, así que las lecturas LaMotte en ppm representan más lbs/acre que las tablas estándar.",
        ergsSource: "Fuente de ERGS / conductividad",
        pocketEcPen: "Medidor EC de bolsillo",
        professionalErgs: "Lectura profesional de ERGS",
        noErgsSkip: "Sin lectura de ERGS (Omitir)",
        ecConductivity: "EC (conductividad)",
        ecUnit: "Unidad de EC",
        ergsMicromhos: "ERGS (micromhos)",
        setPhTo: "Fijar pH en",
        setNutrientTo: "Fijar {nutrient} en",
        balanceSoil: "Equilibrar suelo",
      },
      diy: {
        waterQuality:
          "⚠️ Calidad del agua: Usa siempre agua destilada o desionizada en tus pruebas LaMotte. El agua de la llave o de pozo contiene minerales que sesgan tus lecturas de Calcio y ERGS.",
        kitSupport:
          "Compatible con el equipo LaMotte STH-14 Combination Soil Testing Outfit (extracto Morgan). Otras marcas de kits DIY no usan extracto Morgan y no están calibradas para estos objetivos Reams. Elige ppm o lbs/acre para las lecturas de nutrientes abajo.",
        lbsAcreNote:
          "Los kits LaMotte suelen reportar lbs/acre para una muestra de 6 pulgadas. Si tu kit reporta ppm, selecciona ppm; la calculadora convierte ×2 a lbs/acre.",
        phStrong: "pH:",
        phRest:
          " Mide una suspensión 1:5 de suelo en agua destilada con medidor o tiras de pH.",
        ergsStrong: "ERGS:",
        ergsRest:
          " Opcional. Elige una fuente de ERGS / conductividad si tienes un medidor o una lectura conocida en micromhos.",
        nutrientsStrong: "Nutrientes:",
        nutrientsRest:
          " Usa la carta de color de tu kit; ingresa el punto medio si el color cae entre dos estándares.",
        ecMixNote:
          "Mezcla 1 parte de suelo seco + 2 partes de agua destilada, deja reposar 15 min y prueba el líquido claro.",
        ecConvertNote:
          "Convertido a ERGS micromhos para el motor (1 µmho/cm = 1 µS/cm; TDS ppm usa la escala 500).",
        notMeasuredNote:
          "ERGS se registrará como No medido. Las dosis de fertilizante soluble se reducen 50% hasta que tengas una lectura de conductividad.",
        noBoronZinc: "LaMotte STH-14 no analiza boro ni zinc.",
        resultsBanner:
          "Lectura DIY LaMotte. Los resultados usan el mismo balanceador Reams con extracción fija en LaMotte y nutrientes en lbs/acre. Los resultados DIY son orientativos — útiles para tendencias y planificación de escenarios; usa un informe RBTI de laboratorio para una línea base definitiva.",
        measureBrix: "Medir Brix de la planta →",
      },
      errors: {
        phRange: "El pH debe ser un número entre 0 y 14.",
        magnesiumRequired:
          "El magnesio es obligatorio en lecturas del kit DIY (reglas Ca:Mg / cal).",
        calciumPhosphateRequired: "Calcio y fosfato son obligatorios.",
        ergsReading: "Ingresa una lectura de ERGS de cero o mayor.",
        conductivityReading:
          "Ingresa una lectura de conductividad de cero o mayor.",
        nutrientsNonNegative: "Los valores de nutrientes deben ser cero o mayores.",
      },
      result: {
        print: "Imprimir informe / Guardar como PDF",
        printTip:
          'Consejo: desmarca "Encabezados y pies de página" en el diálogo de impresión para un PDF limpio.',
        extractionWarningTitle: "Advertencia de extracción:",
        extractionWarningBody:
          " Los objetivos Reams están calibrados solo para Morgan/LaMotte. Resultados Mehlich-3, Bray y Olsen falsearán las dosis de enmienda.",
        energyRatios: "Energía y relaciones",
        notMeasured: "No medido",
        ergsZone: "ERGS · {zone}",
        ergsOptimal: "óptimo",
        ergsLowEnergy: "baja energía",
        ergsElevated: "elevado",
        ergsSaltToxicity: "toxicidad por sales",
        targetPk: "Objetivo P:K",
        no3Nh4: "NO₃:NH₄",
        targetNo3Nh4: "Objetivo 1:1",
        dolomiticLime: "Cal dolomítica",
        allowed: "Permitida",
        allowedEpsomPreferred:
          "Permitida — se prefieren sales de Epsom para Mg",
        forbidden: "Prohibida",
        deficits: "Déficits (lbs/acre)",
        amendments: "Enmiendas ({unit})",
        amendmentsUnitAcre: "lbs/acre",
        amendmentsUnitGarden: "lbs/1,000 sq ft",
        amendmentsUnitKgHa: "kg/ha",
        amendmentsUnitKg100: "kg/100 m²",
        noAmendments: "No se recomiendan enmiendas minerales para esta lectura.",
        seeFoliarDrench:
          "Para riegos líquidos y aspersiones foliares, consulta la pestaña Foliar y Riego.",
        applyGarden: "Aplicar {amount} lbs / 1,000 sq ft",
        applyAcre: "Aplicar {amount} lbs/acre",
        applyKgHa: "Aplicar {amount} kg/ha",
        applyKg100: "Aplicar {amount} kg/100 m²",
        followUp: " (+{amount} seguimiento)",
        followUpAcre: ", +{amount} seguimiento",
        altAcre: "({amount} lbs/acre{followUp})",
        altGarden: "({amount} lbs / 1,000 sq ft{followUp})",
        altKgHa: "({amount} kg/ha{followUp})",
        epsomRemainingBalance:
          "Saldo restante: {lbsPerAcre} lbs/acre ({lbsPer1000SqFt} lbs/1,000 sq ft) — aplicar en dosis limitadas de máx. 10 lbs/1,000 sq ft por aplicación.",
        epsomRemainingBalanceUnits:
          "Saldo restante: {primary} ({alternate}) — aplicar en dosis limitadas de máx. 10 lbs/1,000 sq ft por aplicación.",
        traceAmendments: "Enmiendas de traza",
        alerts: "Alertas",
      },
      whatIf: {
        title: "Simulador de escenarios",
        planningNote:
          "Este es tu espacio de planificación. Los deslizadores parten de las cantidades recomendadas. Muévelos para ver cómo aplicar más o menos de cada enmienda cambia las relaciones Ca:Mg y P:K de tu suelo antes de comprar o esparcir una sola libra.",
        noSliders:
          "No se recomienda cal calcítica, yeso, fosfato de roca blanda ni sulfato de potasio para esta lectura.",
        current: "Actual:",
        afterAmendment: "Después de enmienda:",
        ratioLine: "{currentLabel} {current} → {afterLabel} {after}",
      },
      severity: {
        info: "info",
        warning: "advertencia",
        critical: "crítica",
      },
      print: {
        title: "Informe de equilibrio del suelo",
        dateGenerated: "Fecha de generación",
        sampleSource: "Origen de la muestra",
        cropType: "Tipo de cultivo",
        extractionMethod: "Método de extracción",
        inputUnits: "Unidades de entrada",
        labSource: "Lab — {extraction}",
        diySource: "Kit DIY LaMotte",
        submittedInputs: "Datos enviados",
        parameter: "Parámetro",
        value: "Valor",
        unit: "Unidad",
        energyRatios: "Energía y relaciones",
        ergsZoneLine: "Zona ERGS: {zone}. {message}",
        phosphateP2o5: "Fosfato P2O5",
        potashK2o: "Potasio K2O",
        nitrateNo3: "Nitrato NO3",
        ammoniumNh4: "Amonio NH4",
        convertedValues: "Valores convertidos (lbs/acre)",
        targets: "Objetivos",
        target: "Objetivo",
        deficits: "Déficits (lbs/acre)",
        deficit: "Déficit",
        amendments: "Enmiendas ({unit})",
        noAmendments: "No se recomiendan enmiendas minerales para esta lectura.",
        apply: "Aplicar {primary} ({alternate}).",
        followUpApply: "Seguimiento: Aplicar {primary} ({alternate}).",
        epsomRemainingBalance:
          "Saldo restante: {lbsPerAcre} lbs/acre ({lbsPer1000SqFt} lbs/1,000 sq ft) — aplicar en dosis limitadas de máx. 10 lbs/1,000 sq ft por aplicación.",
        epsomRemainingBalanceUnits:
          "Saldo restante: {primary} ({alternate}) — aplicar en dosis limitadas de máx. 10 lbs/1,000 sq ft por aplicación.",
        amountLbsAcre: "{amount} lbs/acre",
        amountGarden: "{amount} lbs/1,000 sq ft",
        amountKgHa: "{amount} kg/ha",
        amountKg100: "{amount} kg/100 m²",
        magnesiumRange: "{min}–{max} lbs/acre",
        magnesiumDynamic: "Ca/7 = {amount} lbs/acre",
        magnesiumFixedTarget: "{amount} lbs/acre",
        lbsAcreSuffix: "{amount} lbs/acre",
      },
      engine: {
        ergs: {
          lowEnergy:
            "Baja energía / hambruna mineral — prioriza insumos minerales más carbono/humatos.",
          optimal:
            "Zona RBTI óptima — liberación ideal de energía electromagnética.",
          elevated:
            "Conductividad elevada — reduce fertilizantes de sales solubles; favorece minerales de liberación lenta.",
          saltToxicity:
            "Alerta de toxicidad por sales / fertilizante — Detén de inmediato todas las aplicaciones de minerales/fertilizantes solubles; lava con riego, humatos y cobertura microbiana.",
          notMeasured: "No medido",
          notMeasuredRates:
            "ERGS no medido. Las dosis de fertilizante soluble se reducen 50%.",
        },
        product: {
          softRockPhosphate: "Fosfato de roca blanda (fosfato coloidal)",
          calciticLime: "Caliza de alto calcio (cal calcítica)",
          gypsum: "Yeso (sulfato de calcio)",
          potassiumSulfate: "Sulfato de potasio (0-0-50)",
          calciumNitrate: "Nitrato de calcio (15.5-0-0)",
          ammoniumSulfate: "Sulfato de amonio",
          epsomSalts: "Sal de Epsom (Sulfato de magnesio)",
          solubor: "Solubor",
          copperSulfate: "Sulfato de cobre",
          ferrousSulfate: "Sulfato ferroso",
          manganeseSulfate: "Sulfato de manganeso",
          zincSulfate: "Sulfato de zinc (monohidrato)",
        },
        element: {
          boron: "Boro",
          copper: "Cobre",
          iron: "Hierro",
          manganese: "Manganeso",
          zinc: "Zinc",
          calcium: "Calcio",
          phosphorus: "Fósforo",
        },
        crop: {
          forage: "forraje",
          rowCrop: "cultivo en hilera",
          forageFramework: "forraje 4:1",
          rowCropFramework: "cultivo en hilera 2:1",
          foragePk: "forraje 4:1",
          rowCropPk: "cultivo en hilera 2:1",
        },
        warn: {
          extractionUnsupported:
            "Los resultados Mehlich-3, Bray y Olsen no están calibrados a los objetivos Reams/Morgan. Usa solo extracción Morgan (lab) o LaMotte (DIY).",
          lamotteNote:
            "Se aceptan valores del kit LaMotte. Ingrésalos como aparecen; usa ppm si tu kit reporta ppm (convertido ×2 a lbs/acre).",
          phOutOfRange:
            "El pH del suelo {ph} está fuera de la ventana RBTI aceptable ({min}–{max}; ideal {ideal}).",
          dolomitic:
            "No uses cal dolomítica. El magnesio ya es adecuado o el Ca:Mg está ajustado (< 6.5). El exceso de magnesio compacta el suelo y bloquea la absorción de calcio. Prefiere caliza de alto calcio o yeso según el pH.",
          caMgRatio:
            "La relación Ca:Mg es {ratio}:1 (ideal ≈ {ideal}:1).",
          noMuriate:
            "Nunca apliques cloruro de potasio (muriato de potasio, 0-0-60). Usa sulfato de potasio (0-0-50), estiércol compostado o kelp cuando se necesite potasio.",
          haltPhosphate:
            "Se detectó déficit de fosfato, pero las aplicaciones solubles/minerales están detenidas por toxicidad de sales ERGS. Lava y restaura la energía antes de aplicar fosfato de roca blanda.",
          haltCalcium:
            "Se detectó déficit de calcio, pero las aplicaciones minerales están detenidas por toxicidad de sales ERGS.",
          haltPotash:
            "Se detectó déficit de potasio, pero los fertilizantes solubles están detenidos por toxicidad de sales ERGS.",
          haltAmmonium:
            "Se detectó déficit de amonio, pero los fertilizantes solubles están detenidos por toxicidad de sales ERGS.",
          haltNitrate:
            "Se detectó déficit de nitrato, pero los fertilizantes solubles están detenidos por toxicidad de sales ERGS.",
          haltMagnesium:
            "Se detectó déficit de magnesio, pero los fertilizantes solubles están detenidos por toxicidad de sales ERGS.",
          pkBlocksK:
            "El potasio está bajo el marco P:K de {framework}, pero el fosfato actual no puede sostener más K₂O sin romper la proporción.",
          ammoniumCap:
            "El déficit calculado supera los límites seguros. Aplica en dosis divididas durante varias semanas.",
          calciumNitrateCap:
            "La dosis calculada de nitrato de calcio supera el límite seguro por aplicación. Aplica en dosis divididas durante varias semanas.",
          softRockCap:
            "El fosfato de roca suave excede el límite de {cap} lbs/acre por temporada. Aplique la cantidad indicada esta temporada; distribuya el resto en temporadas posteriores.",
          epsomCap:
            "Sales de Epsom limitadas a {capAcre} lbs/acre por temporada ({capGarden} lbs/1,000 pies cuadrados por aplicación). Aplique la cantidad indicada esta temporada en dosis limitadas; lleve el resto a la próxima temporada.",
          epsomSuppressedLowCa:
            "El calcio está bajo 2,000 lbs/acre. Se retienen las sales de Epsom para que Ca:Mg no caiga bajo {warn}:1 — eleva el calcio primero.",
          epsomCappedLowCa:
            "El calcio está bajo 2,000 lbs/acre. Las sales de Epsom se limitan para que el Ca:Mg proyectado se mantenga en {warn}:1 o más — termina de elevar el calcio antes de más magnesio.",
          pkRatioLowFavorP:
            "La proporción P₂O₅:K₂O es {ratio}:1 — bajo el objetivo {target}:1 de {crop}. Favorece el fosfato antes que el potasio.",
          pkRatioLowExcessK:
            "La proporción P₂O₅:K₂O es {ratio}:1 — bajo el objetivo. El fósforo es adecuado pero el potasio es excesivo. No agregues fosfato; reduce los aportes de potasio.",
          caMgTight:
            "Ca:Mg es {ratio}:1, bajo el objetivo {ideal}:1. Se retienen las enmiendas de magnesio, incluida la sal de Epsom y la cal dolomítica. Eleva el calcio con caliza de alto calcio o yeso para ampliar la relación.",
        },
        split: {
          seasonFollowUp:
            "Aplique {thisSeason} lbs/acre esta temporada (límite {cap} lbs/acre por temporada); aplique los {followUp} lbs/acre restantes en {seasons} temporadas posteriores.",
          applicationFollowUp:
            "Aplique {cap} lbs/acre por aplicación; aplique los {followUp} lbs/acre restantes como aplicación(es) de seguimiento, respetando el límite de {cap} lbs/acre por aplicación.",
          epsomFollowUp:
            "Aplique {thisSeason} lbs/acre esta temporada como {applications} aplicaciones de máximo {perAppGarden} lbs/1,000 pies cuadrados; lleve los {followUp} lbs/acre restantes a la próxima temporada.",
        },
        reason: {
          softRock:
            "Cubrir déficit de {deficit} lbs/acre de P₂O₅ (≈{pct}% P₂O₅ total). Crédito secundario de Ca aplicado a cal/yeso.",
          calciticTight:
            "Ca:Mg es {ratio}:1 (bajo {ideal}:1). Eleva el calcio a {target} lbs/acre con cal calcítica (≈{pct}% Ca) para ampliar la relación. Tope {cap} lbs/acre por temporada.",
          calciticPh:
            "pH {ph} < {ideal}: eleva el calcio con cal calcítica (≈{pct}% Ca). Tope {cap} lbs/acre por temporada.",
          gypsumTight:
            "Ca:Mg es {ratio}:1 (bajo {ideal}:1). Agrega calcio hasta {target} lbs/acre con yeso (≈{pct}% Ca) para ampliar la relación. Tope {cap} lbs/acre por temporada.",
          gypsumPh:
            "pH {ph} ≥ {ideal}: agrega calcio sin subir más el pH (≈{pct}% Ca). Tope {cap} lbs/acre por temporada.",
          potash:
            "Cubrir {deficit} lbs/acre de K₂O hacia el objetivo P:K {pk}. Nunca uses muriato de potasio.",
          calciumNitrate:
            "pH {ph} < {minPh}: no apliques sulfato de amonio acidificante. Cubrir déficit de {deficit} lbs/acre de NH₄ con nitrato de calcio (≈{pct}% N). El NH₄⁺ (catión) impulsa el crecimiento vegetativo de hojas/tallos.",
          calciumNitrateNo3:
            "Aporta {deficit} lbs/acre de déficit de NO₃ (≈{no3Pct}% N-NO₃, {caPct}% Ca). El nitrato aniónico (NO₃⁻) impulsa la energía reproductiva/fructificación.",
          ammoniumSulfate:
            "Cubrir déficit de {deficit} lbs/acre de NH₄ con sulfato de amonio (≈{pct}% N). Tope {cap} lbs/acre por aplicación. El NH₄⁺ (catión) impulsa el crecimiento vegetativo de hojas/tallos.",
          epsomSalts:
            "Aporta {deficit} lbs/acre de déficit de Mg hacia Ca:Mg {ideal}:1 (≈{pct}% Mg).",
          unmeasuredSoluble:
            "{reason} Dosis reducida 50% porque ERGS no fue medido.",
        },
        trace: {
          deferMacrosAndErgs:
            "Minerales traza diferidos. Estabiliza primero los macros primarios ({macros}) y el ERGS.",
          deferMacros:
            "Minerales traza diferidos. Estabiliza primero los macros primarios ({macros}).",
          deferErgs: "Minerales traza diferidos. Estabiliza primero el ERGS.",
          instruction:
            "Aplica {productLbs} lbs/acre de {product} para aportar {elementLbs} lbs/acre de {element}.",
          highPhIron:
            "El pH alto bloquea el hierro del suelo. No apliques sulfato de hierro al suelo. Aplica hierro quelatado (Fe-EDDHA) como aspersión foliar, o acidifica el suelo con azufre elemental antes de aplicar hierro.",
        },
      },
    },
  },
} as const;

export type Lang = keyof typeof translations;

type NestedDict = { readonly [key: string]: string | NestedDict };

export function lookupTranslation(dict: NestedDict, key: string): string | undefined {
  const parts = key.split(".");
  let current: string | NestedDict | undefined = dict;

  for (const part of parts) {
    if (current == null || typeof current === "string") {
      return undefined;
    }
    current = current[part];
  }

  return typeof current === "string" ? current : undefined;
}

export function interpolate(
  template: string,
  vars: Record<string, string>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : value;
  });
}
