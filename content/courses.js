/*
 * Course catalog. Each course has modules -> lessons (+ an optional in-lesson
 * "quick check"), a quiz per module, and a final exam. `answer` is the index of
 * the correct option. Edit this file and run `npm run seed:reset` to reload.
 */

const q = (question, options, answer, why) => ({ q: question, options, answer, why });

module.exports = [
  // ───────────────────────────────────────────── SOIL
  {
    slug: "soil-science-fundamentals",
    title: "Soil Science Fundamentals",
    subtitle: "Understand the living foundation of every farm",
    description:
      "Learn how soil forms, what it is made of, how plants take up nutrients from it, and how to protect it from erosion. Ideal first course for new growers and agriculture students.",
    category: "Soil",
    level: "Beginner",
    hours: 3,
    instructor: "Dr. Amina Okafor",
    icon: "🌱",
    color: "#8b5e34",
    outcomes: [
      "Describe soil composition, horizons and the five soil-forming factors",
      "Identify soil texture by feel and explain why structure matters",
      "Read a fertilizer label and recognise common nutrient deficiencies",
      "Choose conservation practices that keep topsoil in place",
    ],
    modules: [
      {
        title: "Understanding Soil",
        lessons: [
          {
            title: "What Is Soil?",
            minutes: 10,
            content: `
<p>Soil is far more than dirt. A healthy agricultural soil is roughly <strong>45% mineral particles, 25% water, 25% air and about 5% organic matter</strong> by volume — and it is home to billions of microorganisms per handful.</p>
<h3>How soil forms</h3>
<p>Soil scientists describe five soil-forming factors:</p>
<ul>
  <li><strong>Parent material</strong> – the rock or sediment the soil weathered from.</li>
  <li><strong>Climate</strong> – rainfall and temperature drive weathering and leaching.</li>
  <li><strong>Organisms</strong> – plants, roots, earthworms, fungi and bacteria.</li>
  <li><strong>Topography</strong> – slope and position affect drainage and erosion.</li>
  <li><strong>Time</strong> – forming a few centimetres of topsoil can take hundreds of years.</li>
</ul>
<h3>Soil horizons</h3>
<p>Dig a pit and you will see layers called <em>horizons</em>: the <strong>O</strong> horizon (decomposing organic material), <strong>A</strong> (topsoil, where most roots live), <strong>E</strong> (leached zone, not always present), <strong>B</strong> (subsoil, where clay and minerals accumulate), <strong>C</strong> (weathered parent material) and <strong>R</strong> (bedrock).</p>
<div class="takeaway"><strong>Key takeaway:</strong> Topsoil is a slowly renewable resource — losing it is losing centuries of natural work.</div>`,
            check: q("Which of these is NOT one of the five soil-forming factors?",
              ["Climate", "Parent material", "Fertilizer use", "Time"], 2,
              "The five natural factors are parent material, climate, organisms, topography and time. Fertilizer is a management input."),
          },
          {
            title: "Soil Texture and Structure",
            minutes: 12,
            content: `
<p><strong>Texture</strong> is the proportion of sand, silt and clay particles. Using the USDA system:</p>
<ul>
  <li><strong>Sand</strong>: 0.05–2 mm — gritty, drains fast, holds few nutrients.</li>
  <li><strong>Silt</strong>: 0.002–0.05 mm — smooth, floury feel.</li>
  <li><strong>Clay</strong>: under 0.002 mm — sticky, holds water and nutrients, can drain poorly.</li>
</ul>
<p>A <strong>loam</strong> has a balanced influence of all three and is prized by farmers. You can estimate texture in the field with the <em>ribbon test</em>: moisten soil, squeeze it between thumb and finger, and see how long a ribbon forms. Long ribbons mean more clay.</p>
<h3>Structure</h3>
<p><strong>Structure</strong> is how particles clump into aggregates — granular, blocky, platy or columnar. Good granular structure creates pores for air, water and roots.</p>
<p>You practically cannot change texture on a field scale, but you <em>can</em> improve structure by adding organic matter, reducing tillage, avoiding traffic on wet soil and keeping living roots in the ground.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Texture is what you inherit; structure is what you build.</div>`,
            check: q("Which soil particle is the smallest?", ["Sand", "Silt", "Clay", "Gravel"], 2,
              "Clay particles are smaller than 0.002 mm — much finer than silt or sand."),
          },
        ],
        quiz: [
          q("The surface layer made mostly of decomposing organic material is the…",
            ["O horizon", "B horizon", "C horizon", "R horizon"], 0,
            "The O horizon is the organic layer of leaves and residues on top of the mineral soil."),
          q("A soil with a balanced influence of sand, silt and clay is called a…",
            ["Clay", "Loam", "Sand", "Peat"], 1, "Loam soils combine good drainage with good water and nutrient holding."),
          q("Which soil property can a farmer realistically improve through management?",
            ["Texture", "Parent material", "Structure", "Particle size"], 2,
            "Structure improves with organic matter, reduced tillage and living roots; texture is essentially fixed."),
        ],
      },
      {
        title: "Soil Fertility",
        lessons: [
          {
            title: "Essential Plant Nutrients",
            minutes: 12,
            content: `
<p>Plants need 17 essential elements. Carbon, hydrogen and oxygen come from air and water; the rest come from the soil.</p>
<ul>
  <li><strong>Primary macronutrients:</strong> Nitrogen (N), Phosphorus (P), Potassium (K)</li>
  <li><strong>Secondary macronutrients:</strong> Calcium (Ca), Magnesium (Mg), Sulfur (S)</li>
  <li><strong>Micronutrients:</strong> Iron, Manganese, Zinc, Copper, Boron, Molybdenum, Chlorine, Nickel</li>
</ul>
<h3>Spotting deficiencies</h3>
<ul>
  <li><strong>Nitrogen</strong> drives leafy growth. Because N is mobile in the plant, deficiency shows as yellowing of <em>older, lower</em> leaves first.</li>
  <li><strong>Phosphorus</strong> supports roots and energy transfer; deficient plants are stunted and may turn purplish.</li>
  <li><strong>Potassium</strong> regulates water and disease resistance; look for scorched leaf edges.</li>
</ul>
<h3>Reading a fertilizer label</h3>
<p>A bag marked <strong>15-15-15</strong> contains 15% N, 15% P₂O₅ and 15% K₂O by weight. So a 50 kg bag holds 7.5 kg of nitrogen.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Feed the crop what the soil test says it needs — not more.</div>`,
            check: q("How many kilograms of nitrogen are in a 50 kg bag of 20-10-10 fertilizer?",
              ["5 kg", "10 kg", "20 kg", "2 kg"], 1, "20% of 50 kg = 10 kg of nitrogen."),
          },
          {
            title: "Soil pH and Organic Matter",
            minutes: 10,
            content: `
<p><strong>Soil pH</strong> measures acidity on a 0–14 scale. Most crops grow best between <strong>pH 6.0 and 7.0</strong>, where the majority of nutrients are most available.</p>
<ul>
  <li>To <strong>raise</strong> pH of acidic soil, apply <strong>agricultural lime</strong> (calcium carbonate).</li>
  <li>To <strong>lower</strong> pH of alkaline soil, apply elemental sulfur or acidifying fertilizers.</li>
</ul>
<h3>Organic matter: the soil's engine</h3>
<p>Even a few percent of organic matter dramatically improves soil. It:</p>
<ul>
  <li>holds water like a sponge,</li>
  <li>increases cation exchange capacity (the ability to hold nutrients),</li>
  <li>feeds the microbes that cycle nutrients, and</li>
  <li>glues particles into stable aggregates.</li>
</ul>
<p>Build it with compost, manure, crop residues and cover crops. Test your soil every 2–3 years to track pH, nutrients and organic matter.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Fix pH first — fertilizer is wasted if nutrients are locked up.</div>`,
            check: q("To raise the pH of an acidic soil, a farmer should apply…",
              ["Elemental sulfur", "Agricultural lime", "Urea", "Peat moss"], 1,
              "Lime (calcium carbonate) neutralises acidity and raises pH."),
          },
        ],
        quiz: [
          q("Which of these is a primary macronutrient?", ["Iron", "Zinc", "Potassium", "Boron"], 2,
            "N, P and K are the primary macronutrients."),
          q("Yellowing that starts on older, lower leaves most often indicates a shortage of…",
            ["Nitrogen", "Calcium", "Iron", "Boron"], 0,
            "Nitrogen is mobile and gets moved from old leaves to new growth."),
          q("Most crops grow best in which pH range?", ["4.0–5.0", "6.0–7.0", "8.0–9.0", "9.0–10.0"], 1,
            "Nutrient availability peaks in slightly acidic to neutral soil."),
        ],
      },
      {
        title: "Soil Conservation",
        lessons: [
          {
            title: "How Soil Erodes",
            minutes: 8,
            content: `
<p><strong>Erosion</strong> is the removal of topsoil by water or wind. It strips away the most fertile layer, carries nutrients and sediment into rivers, and reduces yields for decades.</p>
<h3>Water erosion stages</h3>
<ul>
  <li><strong>Sheet erosion</strong> – a thin, uniform layer is washed off; often unnoticed.</li>
  <li><strong>Rill erosion</strong> – small channels form; they can be smoothed out by tillage.</li>
  <li><strong>Gully erosion</strong> – deep channels too large to cross with machinery.</li>
</ul>
<p><strong>Wind erosion</strong> is severe on dry, bare, loose soils in flat open land.</p>
<p>The biggest risk factor for both? <strong>Bare soil.</strong> Raindrops hitting unprotected soil break aggregates apart and seal the surface, so water runs off instead of soaking in.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Keep the soil covered and it stays where it belongs.</div>`,
            check: q("Which type of erosion forms small channels that can be smoothed by normal tillage?",
              ["Sheet", "Rill", "Gully", "Wind"], 1, "Rills are small; gullies are too deep to till across."),
          },
          {
            title: "Conservation Practices",
            minutes: 10,
            content: `
<p>Farmers can dramatically reduce erosion while building soil health:</p>
<ul>
  <li><strong>Cover crops</strong> (e.g. rye, clover, vetch) protect soil between cash crops and add organic matter.</li>
  <li><strong>No-till / reduced tillage</strong> leaves residue on the surface and keeps structure intact.</li>
  <li><strong>Contour farming</strong> – ploughing and planting across the slope, along lines of equal elevation, slows runoff.</li>
  <li><strong>Terracing</strong> turns steep slopes into a series of level steps.</li>
  <li><strong>Windbreaks</strong> – rows of trees or shrubs that reduce wind speed across fields.</li>
  <li><strong>Mulching</strong> protects the surface from raindrop impact and conserves moisture.</li>
</ul>
<p>The soil health principles summarise it: minimise disturbance, keep soil covered, keep living roots year-round, and maximise diversity.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Most conservation practices also save money on fuel, fertilizer and water.</div>`,
            check: q("Planting across a slope along lines of equal elevation is called…",
              ["Terracing", "Contour farming", "Strip tillage", "Mulching"], 1,
              "Contour rows act as many small dams that slow water down."),
          },
        ],
        quiz: [
          q("What is the main purpose of a cover crop?",
            ["To be sold for profit", "To protect and improve soil between cash crops", "To attract pests away", "To increase soil acidity"], 1,
            "Cover crops protect the surface, add organic matter, and can fix nitrogen."),
          q("Windbreaks primarily reduce…", ["Water erosion", "Wind erosion", "Soil acidity", "Weed pressure"], 1,
            "Windbreaks slow wind speed near the ground."),
          q("Which practice causes the least soil disturbance?", ["Mouldboard ploughing", "Disc harrowing", "No-till", "Rotary tilling"], 2,
            "No-till plants directly into residue without turning the soil."),
        ],
      },
    ],
    finalExam: [
      q("Ideal soil is roughly what percent organic matter by volume?", ["About 5%", "About 25%", "About 45%", "About 75%"], 0,
        "Organic matter is a small fraction by volume, but has a huge effect on soil function."),
      q("In which horizon do clay and minerals typically accumulate?", ["O", "A", "B", "R"], 2,
        "The B horizon (subsoil) is the zone of accumulation."),
      q("A long, sticky ribbon in the ribbon test means the soil is high in…", ["Sand", "Silt", "Clay", "Gravel"], 2,
        "Clay makes soil plastic and able to form long ribbons."),
      q("In a 10-20-10 fertilizer, the middle number refers to…", ["Nitrogen", "Phosphate (P₂O₅)", "Potash (K₂O)", "Sulfur"], 1,
        "The order is always N – P₂O₅ – K₂O."),
      q("Which nutrient deficiency often causes purplish, stunted plants?", ["Phosphorus", "Potassium", "Iron", "Nitrogen"], 0,
        "Phosphorus deficiency commonly produces purple tints, especially in young plants."),
      q("The single biggest risk factor for soil erosion is…", ["High organic matter", "Bare soil", "Cover crops", "Living roots"], 1,
        "Uncovered soil is exposed to raindrop impact and wind."),
    ],
  },

  // ───────────────────────────────────────────── CROPS
  {
    slug: "sustainable-crop-production",
    title: "Sustainable Crop Production",
    subtitle: "Grow more with less: rotation, planting and post-harvest",
    description:
      "Plan resilient cropping systems, choose and plant seed correctly, and reduce losses after harvest. Includes practical calculations for germination and seed rates.",
    category: "Crops",
    level: "Intermediate",
    hours: 4,
    instructor: "Prof. Carlos Mendes",
    icon: "🌾",
    color: "#c9a227",
    outcomes: [
      "Design a crop rotation that breaks pest cycles and builds fertility",
      "Evaluate intercropping using the Land Equivalent Ratio",
      "Calculate germination percentage and seeding rates",
      "Reduce post-harvest losses through proper drying and storage",
    ],
    modules: [
      {
        title: "Planning the Cropping System",
        lessons: [
          {
            title: "Crop Rotation",
            minutes: 12,
            content: `
<p><strong>Crop rotation</strong> means growing different crops in sequence on the same field. It is one of the oldest and most effective tools in agriculture.</p>
<h3>Why rotate?</h3>
<ul>
  <li><strong>Breaks pest and disease cycles</strong> – many pests are specific to one crop family and die out without their host.</li>
  <li><strong>Builds fertility</strong> – legumes (beans, peas, clover, soybean) host <em>Rhizobium</em> bacteria in root nodules that fix atmospheric nitrogen.</li>
  <li><strong>Uses the soil profile better</strong> – deep-rooted and shallow-rooted crops draw on different layers.</li>
  <li><strong>Reduces weed pressure</strong> by changing planting times and canopy types.</li>
</ul>
<h3>A simple four-year vegetable rotation</h3>
<ol>
  <li>Legumes (beans, peas) – add nitrogen</li>
  <li>Leafy crops (cabbage, lettuce) – heavy nitrogen feeders</li>
  <li>Fruiting crops (tomato, pepper)</li>
  <li>Root crops (carrot, onion)</li>
</ol>
<div class="takeaway"><strong>Key takeaway:</strong> Avoid planting the same crop family in the same place two seasons in a row.</div>`,
            check: q("Why are legumes valuable in a rotation?",
              ["They repel all insects", "Their root nodules host bacteria that fix atmospheric nitrogen", "They raise soil pH", "They need no water"], 1,
              "Rhizobium bacteria convert N₂ from the air into forms plants can use."),
          },
          {
            title: "Intercropping and Polycultures",
            minutes: 10,
            content: `
<p><strong>Intercropping</strong> is growing two or more crops in the same field at the same time. The classic example is the <em>Three Sisters</em>: maize provides a stalk for beans to climb, beans fix nitrogen, and squash shades the ground to suppress weeds.</p>
<p>Another is the <strong>push–pull</strong> system used in East Africa: a repellent plant (desmodium) between maize rows "pushes" stemborer moths away while an attractive border grass (napier) "pulls" them out of the field.</p>
<h3>Measuring the benefit: Land Equivalent Ratio</h3>
<p>The <strong>LER</strong> compares intercrop yields with sole-crop yields:</p>
<p class="formula">LER = (Yield A in mix ÷ Yield A alone) + (Yield B in mix ÷ Yield B alone)</p>
<p>An LER of <strong>1.3</strong> means you would need 30% more land growing the crops separately to match the intercrop's output. LER &gt; 1 shows an advantage.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Well-chosen crop partners complement each other rather than compete.</div>`,
            check: q("Maize alone yields 4 t/ha and beans alone 2 t/ha. In an intercrop you harvest 3 t/ha maize and 1 t/ha beans. What is the LER?",
              ["0.75", "1.0", "1.25", "2.0"], 2, "3/4 + 1/2 = 0.75 + 0.5 = 1.25 — a 25% land-use advantage."),
          },
        ],
        quiz: [
          q("Which is NOT a benefit of crop rotation?",
            ["Breaking pest cycles", "Improving nitrogen supply", "Guaranteeing zero weeds", "Using different soil layers"], 2,
            "Rotation reduces weeds but never guarantees zero."),
          q("In the Three Sisters system, which crop fixes nitrogen?", ["Maize", "Beans", "Squash", "None"], 1,
            "Beans are legumes."),
          q("An LER below 1.0 means the intercrop is…",
            ["More land-efficient than sole crops", "Less land-efficient than sole crops", "Exactly equivalent", "Always more profitable"], 1,
            "Below 1.0, growing the crops separately uses land more efficiently."),
        ],
      },
      {
        title: "Seeds and Planting",
        lessons: [
          {
            title: "Choosing Quality Seed",
            minutes: 10,
            content: `
<p>Seed is the cheapest input with the biggest impact. Poor seed cannot be fixed by fertilizer.</p>
<h3>Variety choice</h3>
<ul>
  <li>Pick varieties adapted to your <strong>climate, season length and local diseases</strong>.</li>
  <li><strong>Hybrid (F1)</strong> seed gives vigour and uniformity, but saved seed will not grow true-to-type — buy new each season.</li>
  <li><strong>Open-pollinated</strong> varieties can be saved and replanted, staying true-to-type if isolated from other varieties.</li>
  <li><strong>Certified seed</strong> is tested for purity, germination and freedom from seed-borne disease.</li>
</ul>
<h3>Do a germination test</h3>
<p>Place 100 seeds on damp paper towel, roll it up, keep it warm and moist, and count sprouted seeds after about 7 days. If 85 sprout, germination is <strong>85%</strong>.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Test saved or old seed before planting so you can adjust your seeding rate.</div>`,
            check: q("Why shouldn't you save seed from an F1 hybrid crop?",
              ["It is illegal everywhere", "The next generation will not grow true-to-type", "Hybrid seeds never germinate", "It attracts pests"], 1,
              "Offspring of hybrids segregate and are highly variable."),
          },
          {
            title: "Planting Right",
            minutes: 12,
            content: `
<h3>Timing</h3>
<p>Plant when soil temperature and moisture suit the crop. Maize, for example, germinates poorly in cold soils below about 10&nbsp;°C.</p>
<h3>Depth</h3>
<p>A common rule of thumb: plant seeds <strong>2–3 times as deep as their diameter</strong>. Small seeds like carrot go shallow; large seeds like beans go deeper.</p>
<h3>Plant population and seed rate</h3>
<p>Every crop has an optimal plant population. Because not every seed germinates, adjust:</p>
<p class="formula">Seeds needed = Target plants ÷ Germination rate</p>
<p>Example: target 60,000 plants/ha with 80% germination → 60,000 ÷ 0.80 = <strong>75,000 seeds/ha</strong>.</p>
<p>Uniform spacing reduces competition between plants and makes weeding easier.</p>
<div class="takeaway"><strong>Key takeaway:</strong> A uniform, well-timed stand sets the yield ceiling for the whole season.</div>`,
            check: q("You want 50,000 plants/ha and your seed germinates at 90%. Roughly how many seeds should you sow?",
              ["45,000", "50,000", "55,600", "90,000"], 2, "50,000 ÷ 0.9 ≈ 55,556 seeds/ha."),
          },
        ],
        quiz: [
          q("In a germination test, 72 of 80 seeds sprout. What is the germination rate?", ["72%", "80%", "90%", "95%"], 2,
            "72 ÷ 80 = 0.90 = 90%."),
          q("A common rule of thumb for planting depth is…",
            ["Always 10 cm", "2–3 times the seed diameter", "On the surface for all seeds", "Equal to row spacing"], 1,
            "Larger seeds have more energy reserves to push up from deeper."),
          q("Which seed type can be saved and replanted true-to-type?", ["F1 hybrid", "Open-pollinated", "Sterile triploid", "Treated hybrid"], 1,
            "Open-pollinated varieties breed true when isolated."),
        ],
      },
      {
        title: "Harvest and Post-Harvest",
        lessons: [
          {
            title: "Harvesting at the Right Time",
            minutes: 8,
            content: `
<p>Harvest timing balances yield, quality and losses.</p>
<ul>
  <li><strong>Grains</strong> reach physiological maturity (maximum dry weight) before they are dry enough to store. Maize is often harvested at around 20–25% moisture and then dried.</li>
  <li><strong>Leafy vegetables</strong> are best harvested in the cool early morning, when they are fully hydrated.</li>
  <li><strong>Fruits</strong> such as tomatoes and bananas can be picked mature-green and ripened later; others like strawberries do not ripen further after picking.</li>
</ul>
<p>Harvesting too late exposes crops to shattering, lodging, birds, rain damage and field moulds.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Know the maturity indicators for each crop and plan labour and equipment in advance.</div>`,
            check: q("When is the best time of day to harvest leafy vegetables?", ["Midday", "Early morning", "Late afternoon heat", "It doesn't matter"], 1,
              "Cool temperatures and full hydration keep leaves crisp and slow wilting."),
          },
          {
            title: "Post-Harvest Handling and Storage",
            minutes: 12,
            content: `
<p>The FAO estimates that around <strong>14% of food</strong> is lost between harvest and retail. Much of this is preventable.</p>
<h3>Drying grain</h3>
<p>Grain must be dried to a safe moisture — typically <strong>13–14% or below</strong> for maize and most cereals — before storage. Damp grain grows moulds, some of which produce <strong>aflatoxins</strong>, dangerous toxins that can cause liver damage.</p>
<h3>Safe storage</h3>
<ul>
  <li>Clean and sort grain; remove broken and mouldy kernels.</li>
  <li><strong>Hermetic bags and silos</strong> seal grain airtight. Insects use up the oxygen and die, without chemicals.</li>
  <li>Store off the floor, away from walls, in a clean, dry, rodent-proof space.</li>
</ul>
<h3>Perishables</h3>
<p>Fruits and vegetables keep respiring after harvest. Shade, gentle handling and a <strong>cool chain</strong> slow deterioration.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Reducing post-harvest loss is like increasing yield without planting another hectare.</div>`,
            check: q("How does hermetic storage protect grain from insects?",
              ["It releases insecticide", "It deprives insects of oxygen", "It freezes the grain", "It increases humidity"], 1,
              "In an airtight container, respiration lowers oxygen until insects die."),
          },
        ],
        quiz: [
          q("Maize should generally be dried to about what moisture before storage?", ["30%", "25%", "13–14%", "5%"], 2,
            "At 13–14% or less, moulds and insects are greatly reduced."),
          q("Aflatoxins are produced by…", ["Insects", "Moulds", "Rodents", "Sunlight"], 1,
            "Aspergillus moulds produce aflatoxins, especially in warm, damp grain."),
          q("Which practice best slows deterioration of fresh vegetables after harvest?", ["Sun exposure", "Rough handling", "A cool chain", "Storing in plastic in the sun"], 2,
            "Cooling slows respiration and decay."),
        ],
      },
    ],
    finalExam: [
      q("Which plant family is most associated with biological nitrogen fixation?", ["Grasses", "Legumes", "Brassicas", "Solanaceae"], 1,
        "Legumes form nodules with Rhizobium."),
      q("An LER of 1.4 means sole crops would need how much more land to match the intercrop?", ["4%", "14%", "40%", "140%"], 2,
        "1.4 → 40% more land."),
      q("Target 40,000 plants/ha with 80% germination. Seeds required?", ["32,000", "40,000", "48,000", "50,000"], 3,
        "40,000 ÷ 0.8 = 50,000."),
      q("Certified seed is tested for…", ["Price only", "Purity, germination and seed-borne disease", "Colour", "Taste"], 1,
        "Certification guarantees minimum quality standards."),
      q("The push–pull system mainly controls…", ["Drought", "Stemborer pests", "Soil acidity", "Frost"], 1,
        "It repels and traps stemborer moths using companion plants."),
      q("Which is the most important factor in preventing mould in stored grain?", ["Bright light", "Low moisture", "Warm temperatures", "Frequent turning by hand"], 1,
        "Dry grain does not support mould growth."),
    ],
  },

  // ───────────────────────────────────────────── WATER
  {
    slug: "irrigation-water-management",
    title: "Irrigation & Water Management",
    subtitle: "Give crops the right water, at the right time, in the right amount",
    description:
      "Calculate crop water requirements, compare irrigation methods, schedule irrigation using soil moisture, and conserve every drop through mulching and rainwater harvesting.",
    category: "Water",
    level: "Intermediate",
    hours: 3.5,
    instructor: "Eng. Fatima Al-Rashid",
    icon: "💧",
    color: "#2f7fb5",
    outcomes: [
      "Estimate crop water use with ETc = Kc × ETo",
      "Explain field capacity, wilting point and available water",
      "Compare efficiencies of surface, sprinkler and drip irrigation",
      "Build a simple irrigation schedule and convert depths to volumes",
    ],
    modules: [
      {
        title: "Crop Water Needs",
        lessons: [
          {
            title: "Evapotranspiration",
            minutes: 12,
            content: `
<p>Crops lose water in two ways: <strong>evaporation</strong> from the soil surface and <strong>transpiration</strong> through leaf stomata. Together they are called <strong>evapotranspiration (ET)</strong>.</p>
<h3>Reference ET and crop coefficients</h3>
<p>Weather stations estimate <strong>reference evapotranspiration (ETo)</strong> — the water use of a standard grass surface. Crop water use is then:</p>
<p class="formula">ETc = Kc × ETo</p>
<p>The <strong>crop coefficient (Kc)</strong> changes over the season:</p>
<ul>
  <li><strong>Initial stage:</strong> small plants, low Kc (often 0.3–0.5)</li>
  <li><strong>Mid-season:</strong> full canopy, highest Kc (often 1.0–1.2)</li>
  <li><strong>Late season:</strong> maturing crop, Kc declines</li>
</ul>
<p>Example: ETo = 5 mm/day, Kc = 1.2 → ETc = <strong>6 mm/day</strong>.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Crop water demand peaks at full canopy — plan your water supply for that peak.</div>`,
            check: q("ETo is 6 mm/day and Kc is 0.5. What is ETc?", ["3 mm/day", "6 mm/day", "6.5 mm/day", "12 mm/day"], 0,
              "ETc = 0.5 × 6 = 3 mm/day."),
          },
          {
            title: "How Soil Holds Water",
            minutes: 10,
            content: `
<ul>
  <li><strong>Saturation</strong> – all pores are full of water. Excess drains away by gravity.</li>
  <li><strong>Field capacity (FC)</strong> – the water left after free drainage stops, about 1–3 days after soaking.</li>
  <li><strong>Permanent wilting point (PWP)</strong> – water is held so tightly that plants cannot extract it and wilt irreversibly.</li>
</ul>
<p>The water between FC and PWP is <strong>available water</strong>. Clay and loam soils hold much more available water than sandy soils, so sands need smaller, more frequent irrigations.</p>
<p>Irrigators rarely wait until PWP. A common rule is to irrigate when about <strong>50% of available water</strong> has been used (the <em>management allowed depletion</em>), avoiding stress.</p>
<div class="takeaway"><strong>Key takeaway:</strong> The soil is your water bank — know its size before you make deposits.</div>`,
            check: q("Water held between field capacity and permanent wilting point is called…",
              ["Gravitational water", "Available water", "Hygroscopic water", "Runoff"], 1,
              "This is the water plants can actually use."),
          },
        ],
        quiz: [
          q("Evapotranspiration combines…", ["Evaporation and transpiration", "Rainfall and runoff", "Infiltration and drainage", "Condensation and evaporation"], 0,
            "ET = soil evaporation + plant transpiration."),
          q("At which growth stage is Kc usually highest?", ["Initial", "Development", "Mid-season", "Post-harvest"], 2,
            "Full canopy cover maximises transpiration."),
          q("Compared with clay loam, a sandy soil generally…", ["Holds more available water", "Holds less available water", "Never needs irrigation", "Has no field capacity"], 1,
            "Large pores in sand drain quickly."),
        ],
      },
      {
        title: "Irrigation Methods",
        lessons: [
          {
            title: "Surface and Sprinkler Irrigation",
            minutes: 10,
            content: `
<h3>Surface (gravity) irrigation</h3>
<p>Water flows over the field in <strong>furrows, basins or borders</strong>. It is low-cost and needs little energy, but typical application efficiency is often only around <strong>50–60%</strong>, with losses to deep percolation and runoff. Land must be well levelled.</p>
<h3>Sprinkler irrigation</h3>
<p>Water is sprayed through the air like rain — from hand-moved lines, travelling guns or <strong>centre pivots</strong>. Efficiency is typically about <strong>70–85%</strong>. It works on uneven land, but wind and high evaporation reduce uniformity, and pumps need energy.</p>
<div class="takeaway"><strong>Key takeaway:</strong> The "best" method depends on water cost, soil, topography, crop and budget.</div>`,
            check: q("A key requirement for efficient furrow irrigation is…", ["Steep, uneven slopes", "Well-levelled land", "Very sandy soil", "High wind"], 1,
              "Levelling ensures water advances evenly down the field."),
          },
          {
            title: "Drip and Micro-Irrigation",
            minutes: 12,
            content: `
<p><strong>Drip irrigation</strong> delivers water slowly through emitters directly to the root zone. Efficiencies of <strong>85–95%</strong> are common.</p>
<h3>Advantages</h3>
<ul>
  <li>Minimal evaporation and runoff; leaves stay dry, reducing foliar disease.</li>
  <li><strong>Fertigation</strong> – dissolving fertilizer in the irrigation water — feeds plants precisely.</li>
  <li>Fewer weeds between rows, since only the root zone is wetted.</li>
</ul>
<h3>Key components</h3>
<p>Water source → pump → <strong>filter</strong> → pressure regulator → mainline → laterals with emitters. The <strong>filter is critical</strong>: emitters have tiny openings that clog easily with sand, algae or mineral deposits. Flush lines regularly.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Drip saves water, but only if it is filtered, maintained and scheduled properly.</div>`,
            check: q("Which component is most important for preventing emitter clogging?", ["Pump", "Filter", "Timer", "Mainline"], 1,
              "Filtration removes particles before they reach emitters."),
          },
        ],
        quiz: [
          q("Which method typically has the highest application efficiency?", ["Furrow", "Basin", "Sprinkler", "Drip"], 3,
            "Drip often reaches 85–95%."),
          q("Applying fertilizer through the irrigation system is called…", ["Fumigation", "Fertigation", "Leaching", "Chemigation of seeds"], 1,
            "Fertigation = fertilizer + irrigation."),
          q("A disadvantage of sprinkler irrigation is…", ["Works only on flat land", "Wind reduces uniformity", "Cannot irrigate grasses", "Zero energy use"], 1,
            "Wind drift and evaporation affect sprinkler performance."),
        ],
      },
      {
        title: "Scheduling and Conservation",
        lessons: [
          {
            title: "Irrigation Scheduling",
            minutes: 12,
            content: `
<p>Scheduling answers two questions: <strong>when</strong> to irrigate and <strong>how much</strong>.</p>
<h3>Methods</h3>
<ul>
  <li><strong>Feel method</strong> – squeeze soil from the root zone and judge moisture by how it holds together.</li>
  <li><strong>Sensors</strong> – tensiometers measure how tightly water is held; capacitance probes measure moisture content.</li>
  <li><strong>Water balance ("checkbook")</strong> – start at field capacity, subtract daily ETc, add rain and irrigation; irrigate when the allowed depletion is reached.</li>
</ul>
<h3>Converting depth to volume</h3>
<p class="formula">1 mm of water over 1 hectare = 10 m³ = 10,000 litres</p>
<p>So a 25 mm irrigation on 2 ha needs 25 × 10 × 2 = <strong>500 m³</strong>.</p>
<p>Irrigate early in the morning to reduce evaporation and wind losses.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Measure, don't guess — most over-irrigation comes from habit, not need.</div>`,
            check: q("How much water is 20 mm applied to 1 hectare?", ["20 m³", "200 m³", "2,000 m³", "20,000 m³"], 1,
              "20 mm × 10 m³/mm/ha = 200 m³."),
          },
          {
            title: "Conserving Water on the Farm",
            minutes: 10,
            content: `
<ul>
  <li><strong>Mulching</strong> with straw or plastic cuts soil evaporation and keeps roots cool.</li>
  <li><strong>Rainwater harvesting</strong> – collecting runoff from roofs, roads or catchments into ponds and tanks for dry spells.</li>
  <li><strong>Deficit irrigation</strong> – deliberately applying less than full ETc during less sensitive growth stages, protecting the critical ones (often flowering and grain fill).</li>
  <li><strong>Fixing leaks</strong> and maintaining canals, pipes and emitters.</li>
</ul>
<h3>Watch for salinity</h3>
<p>Irrigation water contains dissolved salts that accumulate as water evaporates. Periodically applying extra water to <strong>leach</strong> salts below the root zone, with good drainage, prevents salinity damage.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Every litre saved is a litre available when the crop needs it most.</div>`,
            check: q("Why might a farmer apply extra water beyond crop needs occasionally?",
              ["To leach accumulated salts below the root zone", "To cool the pump", "To increase evaporation", "To attract pollinators"], 0,
              "The leaching fraction carries salts out of the root zone."),
          },
        ],
        quiz: [
          q("A tensiometer measures…", ["Rainfall", "How tightly water is held in soil", "Soil pH", "Wind speed"], 1,
            "Tensiometers measure soil water tension (suction)."),
          q("The best time of day to irrigate to reduce evaporation is…", ["Noon", "Early afternoon", "Early morning", "Any time"], 2,
            "Cooler, calmer conditions reduce losses."),
          q("Deficit irrigation aims to…", ["Flood the field", "Save water during less sensitive growth stages", "Increase salinity", "Replace fertilizer"], 1,
            "Water is concentrated on critical stages."),
        ],
      },
    ],
    finalExam: [
      q("ETo is 4 mm/day and Kc is 1.1. What is ETc?", ["4.4 mm/day", "3.6 mm/day", "5.1 mm/day", "1.1 mm/day"], 0, "1.1 × 4 = 4.4 mm/day."),
      q("Permanent wilting point is the moisture level at which…", ["All pores are full", "Plants can no longer extract water", "Drainage stops", "Leaching starts"], 1,
        "Below PWP, plants wilt and do not recover."),
      q("How much water is needed for a 30 mm irrigation on 3 ha?", ["90 m³", "300 m³", "900 m³", "9,000 m³"], 2, "30 × 10 × 3 = 900 m³."),
      q("Which irrigation method keeps leaves dry and reduces foliar disease?", ["Overhead sprinkler", "Drip", "Rain gun", "Flood"], 1,
        "Drip applies water at the soil surface."),
      q("A common management allowed depletion before irrigating is about…", ["10% of available water", "50% of available water", "90% of available water", "100%"], 1,
        "Around 50% avoids crop stress for many crops."),
      q("Rainwater harvesting primarily…", ["Increases salinity", "Stores water for dry periods", "Raises soil pH", "Prevents photosynthesis"], 1,
        "Stored runoff supplements irrigation in dry spells."),
    ],
  },

  // ───────────────────────────────────────────── PLANT PROTECTION
  {
    slug: "integrated-pest-management",
    title: "Integrated Pest Management (IPM)",
    subtitle: "Control pests smartly, safely and economically",
    description:
      "Combine prevention, scouting, thresholds and a toolbox of cultural, biological and chemical controls to protect crops while protecting people, pollinators and the environment.",
    category: "Plant Protection",
    level: "Beginner",
    hours: 3,
    instructor: "Dr. Lena Park",
    icon: "🐞",
    color: "#b23a48",
    outcomes: [
      "Explain the principles and steps of IPM",
      "Scout fields and keep useful pest records",
      "Use economic thresholds to decide when to act",
      "Apply pesticides responsibly and delay resistance",
    ],
    modules: [
      {
        title: "IPM Principles",
        lessons: [
          {
            title: "What Is IPM?",
            minutes: 10,
            content: `
<p><strong>Integrated Pest Management</strong> is an ecosystem-based approach that combines several tactics to keep pests below damaging levels, with the least risk to people and the environment.</p>
<p>"Pests" include insects, mites, weeds, plant diseases, nematodes and vertebrates such as rodents and birds.</p>
<h3>The IPM steps</h3>
<ol>
  <li><strong>Prevent</strong> – healthy soil, resistant varieties, rotation and sanitation.</li>
  <li><strong>Identify</strong> – know exactly which organism you are dealing with.</li>
  <li><strong>Monitor</strong> – scout regularly and record what you find.</li>
  <li><strong>Decide</strong> – compare pest levels with action thresholds.</li>
  <li><strong>Act</strong> – choose the most selective effective tactic; pesticides as a targeted tool, not the first resort.</li>
  <li><strong>Evaluate</strong> – check whether it worked and learn for next season.</li>
</ol>
<div class="takeaway"><strong>Key takeaway:</strong> The goal is management, not eradication.</div>`,
            check: q("In IPM, chemical pesticides are best used…",
              ["On a fixed weekly calendar", "As the first line of defence", "Selectively, when monitoring shows they are justified", "Never, under any circumstances"], 2,
              "IPM uses pesticides when thresholds are reached and other tactics are insufficient."),
          },
          {
            title: "Know Your Pest",
            minutes: 10,
            content: `
<p>Correct identification prevents wasted sprays. Many insects in a field are <strong>beneficial</strong> — ladybird beetles, lacewings, hoverflies, spiders and parasitoid wasps feed on pests.</p>
<h3>Life cycles matter</h3>
<p>Many pests are only vulnerable at certain stages. Caterpillars are easiest to control when small; some weeds are best removed before they set seed.</p>
<h3>The disease triangle</h3>
<p>Plant disease develops only when three things come together:</p>
<ul>
  <li>a <strong>susceptible host</strong>,</li>
  <li>a <strong>virulent pathogen</strong>, and</li>
  <li>a <strong>favourable environment</strong> (e.g. leaf wetness, humidity, temperature).</li>
</ul>
<p>Remove any one side — resistant varieties, clean seed, or better airflow — and disease is reduced.</p>
<div class="takeaway"><strong>Key takeaway:</strong> If you don't know what it is, you can't manage it well.</div>`,
            check: q("The disease triangle consists of a susceptible host, a pathogen and…",
              ["A pesticide", "A favourable environment", "A pollinator", "Fertilizer"], 1,
              "Without the right environment, infection rarely succeeds."),
          },
        ],
        quiz: [
          q("Which is the first step of IPM?", ["Spraying", "Prevention", "Harvest", "Evaluation"], 1, "Prevention avoids many problems entirely."),
          q("Which of these is usually a beneficial insect?", ["Aphid", "Ladybird beetle", "Whitefly", "Fall armyworm"], 1,
            "Ladybirds and their larvae eat large numbers of aphids."),
          q("Improving airflow in a crop canopy mainly breaks which side of the disease triangle?", ["Host", "Pathogen", "Environment", "None"], 2,
            "Better airflow reduces humidity and leaf wetness."),
        ],
      },
      {
        title: "Monitoring and Thresholds",
        lessons: [
          {
            title: "Scouting Your Fields",
            minutes: 10,
            content: `
<p><strong>Scouting</strong> means systematically inspecting crops to find pests, diseases and beneficial organisms early.</p>
<ul>
  <li>Walk a <strong>W or zig-zag pattern</strong> to sample the whole field, not just the edges.</li>
  <li>Inspect a set number of plants at each stop (e.g. 10 plants × 5 stops) — check undersides of leaves.</li>
  <li>Use <strong>yellow sticky traps</strong> for flying insects like whiteflies and aphids, and <strong>pheromone traps</strong> to detect moth flights.</li>
  <li>Scout at least weekly during the season, more often during risky periods.</li>
</ul>
<h3>Record keeping</h3>
<p>Record the date, location, pest, life stage, counts, beneficials and weather. Over time, records reveal patterns and improve decisions.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Early detection means smaller, cheaper and safer interventions.</div>`,
            check: q("Why walk a W pattern when scouting?",
              ["It is faster", "To get a representative sample of the whole field", "To avoid beneficial insects", "It is required by law"], 1,
              "Pests are often patchy; a W pattern covers the field fairly."),
          },
          {
            title: "Economic Thresholds",
            minutes: 12,
            content: `
<p>Not every pest justifies control. Two key concepts help you decide:</p>
<ul>
  <li><strong>Economic Injury Level (EIL)</strong> – the pest density at which the cost of damage equals the cost of control.</li>
  <li><strong>Economic Threshold (ET)</strong>, also called the <em>action threshold</em> – the pest density at which you should take action. It is set <strong>below the EIL</strong>, so control has time to work before the pest population reaches damaging levels.</li>
</ul>
<p>Example: if the threshold for a caterpillar is 5 larvae per 10 plants and you find 2, keep monitoring. If you find 6, act.</p>
<p>Thresholds vary by crop, region, crop stage and market price — check local extension guidelines.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Act on numbers, not on the mere presence of a pest.</div>`,
            check: q("Why is the economic threshold set below the economic injury level?",
              ["To use more pesticide", "To allow time for control to work before losses exceed control costs", "Because it is cheaper to scout", "To protect weeds"], 1,
              "Acting slightly early prevents the population from crossing the EIL."),
          },
        ],
        quiz: [
          q("Pheromone traps are mainly used to…", ["Kill all pests", "Detect and monitor insect activity", "Fertilize crops", "Measure rainfall"], 1,
            "They attract specific species, indicating when flights begin."),
          q("The pest density at which damage cost equals control cost is the…", ["Economic threshold", "Economic injury level", "Carrying capacity", "Germination rate"], 1,
            "That is the definition of the EIL."),
          q("You find pest numbers below the action threshold. You should…", ["Spray immediately", "Continue monitoring", "Plough the field", "Harvest early"], 1,
            "Below threshold, control isn't economically justified yet."),
        ],
      },
      {
        title: "Control Tactics",
        lessons: [
          {
            title: "Cultural, Mechanical and Biological Control",
            minutes: 12,
            content: `
<h3>Cultural control</h3>
<p>Changing farming practices to make the environment less favourable to pests: crop rotation, <strong>resistant varieties</strong>, adjusting planting dates, sanitation (removing infected residues), balanced fertility and <strong>trap crops</strong>.</p>
<h3>Mechanical and physical control</h3>
<p>Hand-picking, hoeing and mechanical weeding, insect-proof netting, mulches and barriers.</p>
<h3>Biological control</h3>
<p>Using living organisms to suppress pests:</p>
<ul>
  <li><strong>Predators</strong> – ladybirds and lacewings eat aphids.</li>
  <li><strong>Parasitoids</strong> – tiny wasps such as <em>Trichogramma</em> lay eggs inside pest eggs.</li>
  <li><strong>Microbial pesticides</strong> – e.g. <em>Bacillus thuringiensis</em> (Bt), which targets caterpillars.</li>
</ul>
<p>Protect natural enemies with flowering field margins and by avoiding broad-spectrum sprays.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Layer several non-chemical tactics for durable control.</div>`,
            check: q("Releasing Trichogramma wasps to attack moth eggs is an example of…", ["Cultural control", "Chemical control", "Biological control", "Mechanical control"], 2,
              "Using natural enemies is biological control."),
          },
          {
            title: "Responsible Pesticide Use and Resistance",
            minutes: 12,
            content: `
<p>When pesticides are needed, use them safely and precisely.</p>
<ul>
  <li><strong>Read and follow the label</strong> – it is a legal document covering rate, crop, target and safety.</li>
  <li>Wear the required <strong>personal protective equipment (PPE)</strong>.</li>
  <li>Respect the <strong>pre-harvest interval (PHI)</strong> – the minimum days between last application and harvest.</li>
  <li>Calibrate sprayers, avoid drift, and don't spray when pollinators are active on flowering crops.</li>
  <li>Prefer selective products and <strong>spot treatments</strong> over blanket sprays.</li>
</ul>
<h3>Managing resistance</h3>
<p>Repeated use of the same chemistry selects for resistant individuals. <strong>Rotate products with different modes of action</strong> (see IRAC, FRAC and HRAC group numbers on labels) and combine with non-chemical methods.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Every unnecessary spray speeds up resistance and harms beneficials.</div>`,
            check: q("Rotating pesticides with different modes of action helps to…", ["Increase residues", "Delay pest resistance", "Shorten the PHI", "Kill beneficials faster"], 1,
              "Different modes of action prevent selection for one resistance mechanism."),
          },
        ],
        quiz: [
          q("The minimum time between the last spray and harvest is the…", ["Re-entry interval", "Pre-harvest interval", "Threshold period", "Half-life"], 1,
            "The PHI protects consumers from residues."),
          q("Bt (Bacillus thuringiensis) mainly targets…", ["Weeds", "Caterpillars", "Fungi", "Rodents"], 1,
            "Bt toxins act on the guts of certain insect larvae."),
          q("Which is a cultural control?", ["Planting resistant varieties", "Spraying insecticide", "Releasing ladybirds", "Using sticky traps"], 0,
            "Variety choice is a farming-practice decision."),
        ],
      },
    ],
    finalExam: [
      q("The overall goal of IPM is to…", ["Eradicate all pests", "Keep pests below damaging levels with minimal risk", "Maximise pesticide sales", "Avoid scouting"], 1,
        "Management, not eradication."),
      q("A pest's economic threshold is reached. The IPM response is to…", ["Ignore it", "Select and apply an appropriate control", "Wait until the EIL", "Replant the field"], 1,
        "The threshold triggers action."),
      q("Yellow sticky traps are most useful for monitoring…", ["Soil nematodes", "Whiteflies and aphids", "Rodents", "Root rot"], 1,
        "Many small flying insects are attracted to yellow."),
      q("Which practice best protects natural enemies?", ["Broad-spectrum sprays", "Flowering field margins", "Burning residues", "Calendar spraying"], 1,
        "Flowers provide nectar and shelter for beneficials."),
      q("Resistance develops faster when farmers…", ["Rotate modes of action", "Use the same chemistry repeatedly", "Use biological control", "Scout regularly"], 1,
        "Repeated selection pressure favours resistant pests."),
      q("Removing and destroying infected crop residues is an example of…", ["Sanitation (cultural control)", "Biological control", "Chemical control", "Genetic control"], 0,
        "Sanitation removes sources of inoculum."),
    ],
  },

  // ───────────────────────────────────────────── LIVESTOCK
  {
    slug: "livestock-management-essentials",
    title: "Livestock Management Essentials",
    subtitle: "Feeding, health and welfare for productive animals",
    description:
      "Master the basics of animal nutrition, ration balancing, disease prevention, biosecurity, housing and welfare for cattle, small ruminants and poultry.",
    category: "Livestock",
    level: "Beginner",
    hours: 3.5,
    instructor: "Dr. Samuel Mwangi",
    icon: "🐄",
    color: "#3f7d4e",
    outcomes: [
      "Describe the main nutrients and feed types for livestock",
      "Balance a simple ration with the Pearson square",
      "Recognise signs of illness and apply biosecurity measures",
      "Apply the Five Freedoms to housing and handling",
    ],
    modules: [
      {
        title: "Animal Nutrition",
        lessons: [
          {
            title: "Nutrients and Feeds",
            minutes: 12,
            content: `
<p>Animals need six classes of nutrients: <strong>water, energy (carbohydrates and fats), protein, minerals, vitamins</strong> — and of these, <strong>water is the most critical</strong>. Animals deprived of water decline much faster than those deprived of feed.</p>
<h3>Feed types</h3>
<ul>
  <li><strong>Roughages</strong> – high in fibre: pasture, hay, silage, crop residues.</li>
  <li><strong>Concentrates</strong> – high in energy or protein: grains, oilseed cakes, bran.</li>
  <li><strong>Supplements</strong> – mineral licks, vitamin premixes.</li>
</ul>
<h3>Ruminants vs monogastrics</h3>
<p>Cattle, sheep and goats are <strong>ruminants</strong> with a four-compartment stomach: <strong>rumen, reticulum, omasum and abomasum</strong>. Microbes in the rumen — the largest compartment — ferment fibre, letting ruminants thrive on roughage. Pigs and poultry are <strong>monogastrics</strong> with a simple stomach, so they rely more on concentrates.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Clean, plentiful water is the cheapest way to boost productivity.</div>`,
            check: q("Which is the largest compartment of the ruminant stomach?", ["Reticulum", "Omasum", "Abomasum", "Rumen"], 3,
              "The rumen is a large fermentation vat full of microbes."),
          },
          {
            title: "Balancing a Ration",
            minutes: 14,
            content: `
<p>A <strong>ration</strong> is the feed an animal receives in 24 hours. A balanced ration meets its needs for maintenance, growth, pregnancy and milk.</p>
<h3>Dry matter intake</h3>
<p>Feeds are compared on a <strong>dry matter (DM)</strong> basis because water content varies widely. A cow commonly eats around <strong>2.5–3% of its body weight</strong> in DM per day. A 500 kg cow at 3% eats about 15 kg DM.</p>
<h3>The Pearson square</h3>
<p>To mix two feeds to reach a target crude protein (CP):</p>
<ol>
  <li>Example: maize (9% CP) and soybean meal (44% CP), target 16% CP.</li>
  <li>Subtract diagonally: 44 − 16 = <strong>28 parts maize</strong>; 16 − 9 = <strong>7 parts soybean meal</strong>.</li>
  <li>Total 35 parts → maize 28/35 = <strong>80%</strong>, soybean meal 7/35 = <strong>20%</strong>.</li>
</ol>
<p>The target must lie between the two feed values.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Balance on a dry-matter basis and always check the target sits between your ingredients.</div>`,
            check: q("Roughly how much dry matter would a 400 kg cow eat per day at 3% of body weight?", ["4 kg", "8 kg", "12 kg", "30 kg"], 2,
              "400 × 0.03 = 12 kg DM."),
          },
        ],
        quiz: [
          q("Which nutrient is most critical for livestock survival?", ["Protein", "Water", "Vitamins", "Fat"], 1,
            "Water deprivation is the fastest threat to life and production."),
          q("Hay and silage are examples of…", ["Concentrates", "Roughages", "Supplements", "Additives"], 1, "They are high-fibre feeds."),
          q("Using a Pearson square to mix 10% CP and 40% CP feeds for a 20% CP target, the 10% feed makes up…", ["1/3", "2/3", "1/2", "3/4"], 1,
            "40−20 = 20 parts of the 10% feed; 20−10 = 10 parts of the 40% feed → 20/30 = 2/3."),
        ],
      },
      {
        title: "Health and Biosecurity",
        lessons: [
          {
            title: "Recognising Sick Animals",
            minutes: 10,
            content: `
<p>Daily observation is the cheapest health tool. Know what "normal" looks like for your animals so you can spot changes early.</p>
<h3>Warning signs</h3>
<ul>
  <li>Isolation from the herd or flock, dullness, head held low</li>
  <li>Reduced appetite, rumination or water intake; sudden drop in milk or eggs</li>
  <li>Abnormal breathing, coughing, nasal or eye discharge</li>
  <li>Diarrhoea, lameness, swellings, rough coat</li>
  <li>Abnormal body temperature — normal for adult cattle is about <strong>38.0–39.3&nbsp;°C</strong>, taken rectally</li>
</ul>
<p>Separate sick animals, record what you see, and call a veterinarian early. Treating promptly is cheaper and kinder than treating late.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Observe daily, record everything, and act early.</div>`,
            check: q("A cow's rectal temperature is 40.5 °C. This most likely indicates…", ["Normal health", "Fever", "Hypothermia", "Recent feeding"], 1,
              "It is above the normal range of roughly 38.0–39.3 °C."),
          },
          {
            title: "Biosecurity and Vaccination",
            minutes: 12,
            content: `
<p><strong>Biosecurity</strong> is the set of measures that keeps diseases out of a farm and stops them spreading within it.</p>
<ul>
  <li><strong>Quarantine</strong> new or returning animals, typically for 2–4 weeks, before mixing them with the herd.</li>
  <li>Control visitors and vehicles; provide <strong>footbaths</strong> and clean boots or overalls.</li>
  <li>Keep rodents, wild birds and stray animals away from feed and housing.</li>
  <li>Clean and disinfect equipment and pens between groups.</li>
  <li>Dispose of dead animals safely.</li>
</ul>
<h3>Vaccination</h3>
<p>Vaccines prime the immune system against specific diseases. Work with a vet on a <strong>vaccination schedule</strong> suited to local disease risks, store vaccines at the correct temperature, and keep records.</p>
<p>Remember that some animal diseases are <strong>zoonoses</strong> — transmissible to humans — so good hygiene protects your family too.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Keeping disease out is far cheaper than treating it.</div>`,
            check: q("What should be done with newly purchased animals?", ["Mix immediately with the herd", "Quarantine them before mixing", "Vaccinate the existing herd only", "Sell them on quickly"], 1,
              "Quarantine allows hidden infections to show before they spread."),
          },
        ],
        quiz: [
          q("A disease that can pass from animals to humans is called a…", ["Zoonosis", "Mutation", "Deficiency", "Allergy"], 0,
            "Examples include brucellosis and rabies."),
          q("Which is a biosecurity measure?", ["Footbaths at entrances", "Sharing equipment between farms without cleaning", "Free visitor access to pens", "Leaving carcasses in the field"], 0,
            "Footbaths reduce pathogens carried on footwear."),
          q("An early sign of illness in a ruminant is…", ["Increased rumination", "Reduced appetite and isolation", "Bright alert eyes", "Normal milk yield"], 1,
            "Changes in behaviour and appetite often come first."),
        ],
      },
      {
        title: "Housing and Welfare",
        lessons: [
          {
            title: "Housing Design",
            minutes: 10,
            content: `
<p>Good housing protects animals from weather and predators while keeping them healthy and productive.</p>
<ul>
  <li><strong>Ventilation</strong> – removes moisture, ammonia and heat; poor air quality causes respiratory disease.</li>
  <li><strong>Space</strong> – overcrowding increases stress, injuries and disease spread.</li>
  <li><strong>Dry, clean bedding</strong> and good <strong>drainage</strong> prevent mastitis, foot problems and parasites.</li>
  <li><strong>Shade and cooling</strong> reduce heat stress, which lowers feed intake, milk yield and fertility.</li>
  <li>Easy access to feed and clean water for every animal.</li>
</ul>
<div class="takeaway"><strong>Key takeaway:</strong> If the air smells of ammonia to you, it is harmful to the animals.</div>`,
            check: q("Strong ammonia smell in a poultry house mainly signals…", ["Good hygiene", "Poor ventilation and wet litter", "Too much feed", "Cold weather benefits"], 1,
              "Ammonia comes from wet manure and builds up without airflow."),
          },
          {
            title: "Animal Welfare and the Five Freedoms",
            minutes: 10,
            content: `
<p>Good welfare is ethical and profitable: well-treated animals grow, reproduce and produce better.</p>
<h3>The Five Freedoms</h3>
<ol>
  <li>Freedom from <strong>hunger and thirst</strong></li>
  <li>Freedom from <strong>discomfort</strong></li>
  <li>Freedom from <strong>pain, injury and disease</strong></li>
  <li>Freedom to <strong>express normal behaviour</strong></li>
  <li>Freedom from <strong>fear and distress</strong></li>
</ol>
<h3>Low-stress handling</h3>
<p>Move animals calmly and quietly; work with their flight zone and herd instincts; avoid shouting, sticks and electric prods. Well-designed races and pens make handling safer for animals and people.</p>
<div class="takeaway"><strong>Key takeaway:</strong> Calm animals are safer, healthier and more productive.</div>`,
            check: q("Providing enough space for animals to move and socialise mainly supports which freedom?",
              ["Freedom from hunger", "Freedom to express normal behaviour", "Freedom from disease", "None of these"], 1,
              "Space and company allow natural behaviours."),
          },
        ],
        quiz: [
          q("Poor ventilation in livestock housing most commonly leads to…", ["Respiratory disease", "Better growth", "Lower feed costs", "Stronger hooves"], 0,
            "Moisture and ammonia irritate airways."),
          q("Which is one of the Five Freedoms?", ["Freedom from fear and distress", "Freedom from vaccination", "Freedom to roam off-farm", "Freedom from handling"], 0,
            "The five include freedom from fear and distress."),
          q("Heat stress in dairy cows typically causes…", ["Higher milk yield", "Reduced feed intake and milk yield", "Improved fertility", "No effect"], 1,
            "Shade and cooling help maintain production."),
        ],
      },
    ],
    finalExam: [
      q("Which animals have a four-compartment stomach?", ["Pigs", "Chickens", "Goats", "Horses"], 2, "Goats are ruminants."),
      q("Feeds are compared on a dry matter basis because…", ["Water content varies widely", "It is cheaper", "Animals don't need water", "It increases protein"], 0,
        "DM removes the effect of different moisture levels."),
      q("Pearson square: mixing 8% and 38% CP feeds to reach 18% CP. Parts of the 38% feed?", ["10", "20", "18", "30"], 0,
        "18 − 8 = 10 parts of the 38% feed (and 38 − 18 = 20 parts of the 8% feed)."),
      q("Typical quarantine for newly arrived animals is about…", ["1 hour", "1 day", "2–4 weeks", "1 year"], 2,
        "Long enough for incubating diseases to appear."),
      q("Normal rectal temperature for adult cattle is approximately…", ["35 °C", "38.0–39.3 °C", "41–42 °C", "37 °C exactly"], 1,
        "Values above this range suggest fever."),
      q("Which handling approach supports animal welfare?", ["Shouting to hurry animals", "Using flight zones and calm movement", "Frequent electric prod use", "Isolating animals during moves"], 1,
        "Low-stress handling reduces injuries and stress."),
    ],
  },
];
