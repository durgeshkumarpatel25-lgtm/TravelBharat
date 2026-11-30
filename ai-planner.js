// ==========================================================================
// TRAVELBHARAT ELITE - AI BUDGET JOURNEY ARCHITECT & CHART GENERATOR
// ==========================================================================

let currentAIPlan = null;
let selectedHotelName = null;
let selectedDayHotels = {}; // { dayIndex: optionIndex (-1 = Own Stay) }

// Extended India States Catalog (covers STATES_DIRECTORY + popular Indian states)
const INDIA_EXTENDED_PLACES = {
    "maharashtra": [
        { title: "Ajanta & Ellora Caves", city: "Aurangabad", category: "heritage", rating: 4.94, bestTime: "Oct - Mar", description: "UNESCO rock-cut Buddhist, Hindu, and Jain cave monuments with breathtaking ancient frescoes." },
        { title: "Lonavala & Sahyadri Forts", city: "Lonavala", category: "nature", rating: 4.82, bestTime: "Jul - Feb", description: "Misty Western Ghats valleys, cascading waterfalls, and historic Maratha hill forts." },
        { title: "Marine Drive & Gateway of India", city: "Mumbai", category: "heritage", rating: 4.88, bestTime: "Nov - Feb", description: "Iconic Arabian Sea promenade, Victorian Gothic architecture, and vibrant culinary heritage." }
    ],
    "tamil nadu": [
        { title: "Meenakshi Amman Temple", city: "Madurai", category: "spiritual", rating: 4.96, bestTime: "Oct - Mar", description: "Towering Dravidian gopurams adorned with thousands of vibrant sculptures and sacred halls." },
        { title: "Ooty & Nilgiri Toy Train", city: "Ooty", category: "nature", rating: 4.89, bestTime: "Mar - Jun", description: "Emerald tea estates, misty Nilgiri peaks, and UNESCO heritage mountain railway." },
        { title: "Mahabalipuram Shore Temple", city: "Mahabalipuram", category: "heritage", rating: 4.91, bestTime: "Nov - Feb", description: "8th-century granite Pallava temples overlooking the Bay of Bengal." }
    ],
    "karnataka": [
        { title: "Hampi UNESCO Ruins", city: "Hampi", category: "heritage", rating: 4.95, bestTime: "Oct - Feb", description: "Surreal boulder-strewn landscape of the Vijayanagara Empire with Virupaksha & Vittala temples." },
        { title: "Coorg Coffee Estates", city: "Madikeri", category: "nature", rating: 4.88, bestTime: "Oct - Mar", description: "Misty spice and coffee plantations, Abbey Falls, and tranquil Kodava hospitality." },
        { title: "Mysore Royal Palace", city: "Mysuru", category: "heritage", rating: 4.92, bestTime: "Oct - Feb", description: "Indo-Saracenic royal palace illuminated by 97,000 bulbs and rich Wodeyar heritage." }
    ],
    "gujarat": [
        { title: "Rann of Kutch White Desert", city: "Dhordo", category: "nature", rating: 4.93, bestTime: "Nov - Feb", description: "Vast shimmering white salt marsh under moonlit skies with vibrant Kutchi folk culture." },
        { title: "Gir National Park", city: "Sasan Gir", category: "nature", rating: 4.90, bestTime: "Dec - Mar", description: "The last natural habitat of the majestic Asiatic Lion in dry deciduous forests." },
        { title: "Statue of Unity & Somnath", city: "Kevadia / Somnath", category: "heritage", rating: 4.87, bestTime: "Oct - Mar", description: "World's tallest monument alongside the eternal coastal Jyotirlinga shrine of Somnath." }
    ],
    "west bengal": [
        { title: "Darjeeling Himalayan Railway", city: "Darjeeling", category: "nature", rating: 4.91, bestTime: "Mar - May", description: "Kanchenjunga sunrise views from Tiger Hill, aromatic tea gardens, and heritage toy train." },
        { title: "Sundarbans Mangrove Delta", city: "South 24 Parganas", category: "nature", rating: 4.86, bestTime: "Nov - Feb", description: "World's largest tidal mangrove forest and UNESCO sanctuary of the Royal Bengal Tiger." },
        { title: "Victoria Memorial & Howrah", city: "Kolkata", category: "heritage", rating: 4.89, bestTime: "Oct - Mar", description: "Marble colonial grandeur, literary cafes, and timeless Bengali cultural heritage." }
    ],
    "sikkim": [
        { title: "Tsomgo Lake & Nathula Pass", city: "Gangtok", category: "adventure", rating: 4.94, bestTime: "Mar - Jun", description: "Glacial alpine lake at 12,310 ft surrounded by snow-clad Eastern Himalayan peaks." },
        { title: "Yumthang Valley of Flowers", city: "Lachung", category: "nature", rating: 4.92, bestTime: "Apr - Jun", description: "Rhododendron-carpeted alpine valley with natural hot springs and yak pastures." }
    ],
    "assam": [
        { title: "Kaziranga National Park", city: "Kohora", category: "nature", rating: 4.95, bestTime: "Nov - Apr", description: "UNESCO World Heritage grassland sanctuary famous for the Great Indian One-Horned Rhinoceros." },
        { title: "Majuli River Island", city: "Jorhat", category: "spiritual", rating: 4.85, bestTime: "Oct - Mar", description: "World's largest river island on the Brahmaputra, home to Neo-Vaishnavite Satras." }
    ],
    "delhi": [
        { title: "Humayun's Tomb & Qutub Minar", city: "New Delhi", category: "heritage", rating: 4.91, bestTime: "Oct - Mar", description: "UNESCO Mughal garden-tomb and the iconic 73-meter Indo-Islamic victory tower." },
        { title: "Red Fort & Chandni Chowk", city: "Old Delhi", category: "heritage", rating: 4.88, bestTime: "Oct - Mar", description: "17th-century imperial Mughal fortress paired with legendary street-food lanes." }
    ],
    "andaman & nicobar": [
        { title: "Radhanagar Beach (Havelock)", city: "Swaraj Dweep", category: "coastal", rating: 4.97, bestTime: "Nov - Apr", description: "Asia's finest turquoise-water white-sand beach fringed by lush tropical rainforest." },
        { title: "Cellular Jail & Ross Island", city: "Port Blair", category: "heritage", rating: 4.89, bestTime: "Oct - May", description: "Historic freedom-struggle monument and coral-fringed island ruins." }
    ]
};

const CATEGORY_LABELS = {
    all: "Mixed Explorer",
    heritage: "Royal Heritage & Forts",
    nature: "Nature & Wildlife",
    adventure: "High Adventure & Mountains",
    spiritual: "Spiritual & Pilgrimage",
    coastal: "Coastal & Beaches",
    solo: "Solo Backpacking",
    family: "Family Vacation",
    couple: "Couple & Honeymoon"
};

const HOTEL_TIER_MIN_DAILY = {
    auto: 1200,
    budget: 1200,
    comfort: 2500,
    boutique: 5500,
    luxury: 12000
};

// Initialize live preview, unified states, constraints & URL query prefill on DOM load
document.addEventListener("DOMContentLoaded", () => {
    populateUnifiedStateDropdown();
    applyPlannerQueryParams();

    ["aiTravelerName", "aiCategory", "aiDays", "aiBudget", "aiState", "aiHotelTier", "aiIncludeHotels"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("input", () => {
                enforceHotelBudgetConstraints();
                updateAILivePreview();
            });
            el.addEventListener("change", () => {
                enforceHotelBudgetConstraints();
                updateAILivePreview();
            });
        }
    });

    enforceHotelBudgetConstraints();
    updateAILivePreview();
});

function populateUnifiedStateDropdown() {
    const stateSelect = document.getElementById("aiState");
    if (!stateSelect) return;

    const list = (typeof UNIFIED_INDIA_STATES !== "undefined" && Array.isArray(UNIFIED_INDIA_STATES))
        ? UNIFIED_INDIA_STATES
        : (typeof STATES_DIRECTORY !== "undefined" ? STATES_DIRECTORY : []);

    // Keep first Pan-India option, rebuild rest from single source of truth
    stateSelect.innerHTML = `<option value="india">🇮🇳 All India (Pan-India Best Match)</option>`;
    list.forEach(st => {
        const opt = document.createElement("option");
        opt.value = st.id;
        opt.textContent = `${st.icon || "📍"} ${st.name}`;
        stateSelect.appendChild(opt);
    });
}

function enforceHotelBudgetConstraints() {
    // Allow user to enter any budget freely; show an advisory note only if budget is very tight for chosen tier
    const days = Math.max(1, parseInt(document.getElementById("aiDays")?.value, 10) || 5);
    const includeHotels = (document.getElementById("aiIncludeHotels")?.value || "yes") === "yes";
    const hotelTier = document.getElementById("aiHotelTier")?.value || "auto";
    const budgetEl = document.getElementById("aiBudget");
    const hintEl = document.getElementById("aiBudgetConstraintHint");

    if (budgetEl) {
        budgetEl.min = 500;
    }

    document.querySelectorAll(".ai-budget-pill").forEach(btn => {
        btn.disabled = false;
        btn.classList.remove("disabled");
        btn.title = "";
    });

    const minDaily = includeHotels ? (HOTEL_TIER_MIN_DAILY[hotelTier] || 1200) : 800;
    const recommendedMin = minDaily * days;
    const currentVal = parseInt(budgetEl?.value, 10) || 0;

    if (hintEl) {
        if (includeHotels && hotelTier !== "auto" && currentVal > 0 && currentVal < recommendedMin) {
            hintEl.style.display = "block";
            hintEl.innerText = `Tip: Recommended budget for ${days} days with ${hotelTier.toUpperCase()} stay is ~₹${recommendedMin.toLocaleString("en-IN")}, or AI will optimize stays to fit ₹${currentVal.toLocaleString("en-IN")}.`;
        } else {
            hintEl.style.display = "none";
        }
    }
}

function applyPlannerQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    const hotel = params.get("hotel");
    if (cat) {
        const catEl = document.getElementById("aiCategory");
        if (catEl && [...catEl.options].some(o => o.value === cat)) {
            catEl.value = cat;
        }
    }
    if (hotel) {
        const hotelEl = document.getElementById("aiHotelTier");
        if (hotelEl && [...hotelEl.options].some(o => o.value === hotel)) {
            hotelEl.value = hotel;
        }
    }
}

function prefillPlannerFromService(event, category, hotelTier) {
    if (event) event.preventDefault();
    const catEl = document.getElementById("aiCategory");
    const hotelEl = document.getElementById("aiHotelTier");
    if (catEl && category) catEl.value = category;
    if (hotelEl && hotelTier) hotelEl.value = hotelTier;

    const url = new URL(window.location.href);
    if (category) url.searchParams.set("category", category);
    if (hotelTier) url.searchParams.set("hotel", hotelTier);
    url.hash = "planner";
    window.history.replaceState({}, "", url.toString());

    enforceHotelBudgetConstraints();
    updateAILivePreview();
    const plannerEl = document.getElementById("planner");
    if (plannerEl) plannerEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setAIDays(days) {
    const el = document.getElementById("aiDays");
    if (el) {
        el.value = days;
        enforceHotelBudgetConstraints();
        updateAILivePreview();
    }
}

function setAIBudget(amount) {
    const el = document.getElementById("aiBudget");
    if (el) {
        const minVal = parseInt(el.min, 10) || 1500;
        el.value = Math.max(amount, minVal);
        updateAILivePreview();
    }
}

function setAIStepProgress(stepNum) {
    document.querySelectorAll(".ai-step-chip").forEach((chip, idx) => {
        chip.classList.toggle("active", idx + 1 <= stepNum);
    });
}

function toggleHotelTierVisibility() {
    const inc = document.getElementById("aiIncludeHotels")?.value || "yes";
    const grp = document.getElementById("aiHotelTierGroup");
    if (grp) {
        grp.style.display = inc === "yes" ? "flex" : "none";
    }
    enforceHotelBudgetConstraints();
    updateAILivePreview();
}

function startTripForPlace(placeTitle, stateName, categoryName) {
    const targetInput = document.getElementById("aiTargetPlace");
    const banner = document.getElementById("aiFocusedPlaceBanner");
    const bannerText = document.getElementById("aiFocusedPlaceText");
    const stateSelect = document.getElementById("aiState");
    const catSelect = document.getElementById("aiCategory");

    if (targetInput) targetInput.value = placeTitle || "";
    if (banner && bannerText && placeTitle) {
        bannerText.innerText = `📍 Planning Trip for: ${placeTitle}${stateName ? " (" + stateName.toUpperCase() + ")" : ""}`;
        banner.style.display = "flex";
    }

    if (stateSelect && stateName) {
        const cleanTarget = stateName.toLowerCase().trim();
        for (const opt of stateSelect.options) {
            if (opt.value.toLowerCase() === cleanTarget || cleanTarget.includes(opt.value.toLowerCase())) {
                stateSelect.value = opt.value;
                break;
            }
        }
    }

    if (catSelect && categoryName) {
        const c = categoryName.toLowerCase();
        if (c.includes("heritage")) catSelect.value = "heritage";
        else if (c.includes("nature") || c.includes("wildlife")) catSelect.value = "nature";
        else if (c.includes("adventure") || c.includes("mountain")) catSelect.value = "adventure";
        else if (c.includes("spirit") || c.includes("relig")) catSelect.value = "spiritual";
        else if (c.includes("coast") || c.includes("beach")) catSelect.value = "coastal";
    }

    updateAILivePreview();
    const plannerEl = document.getElementById("planner");
    if (plannerEl) plannerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
        const nameInput = document.getElementById("aiTravelerName");
        if (nameInput) nameInput.focus();
    }, 500);
}

function clearFocusedPlace() {
    const targetInput = document.getElementById("aiTargetPlace");
    const banner = document.getElementById("aiFocusedPlaceBanner");
    if (targetInput) targetInput.value = "";
    if (banner) banner.style.display = "none";
}

function getBudgetTier(dailyBudget) {
    if (dailyBudget < 2500) {
        return {
            name: "Budget Backpacker",
            stayType: "Clean Hostels, Dharamshalas & Homestays",
            transportType: "State Buses, Sleeper Trains & Shared Autos",
            mealType: "Authentic Local Dhabas & Street Delicacies",
            badgeColor: "#38bdf8"
        };
    }
    if (dailyBudget < 6500) {
        return {
            name: "Smart Comfort",
            stayType: "3★ Boutique Hotels & Verified Heritage Stays",
            transportType: "AC Chair Car / 3AC Trains & Local Cabs",
            mealType: "Popular Regional Restaurants & Cafe Dining",
            badgeColor: "#10b981"
        };
    }
    if (dailyBudget < 15000) {
        return {
            name: "Premium Boutique",
            stayType: "4★ Resorts, Heritage Havelis & Eco-Lodges",
            transportType: "Private AC Sedan / SUV & Domestic Flights",
            mealType: "Curated Fine Dining & Traditional Thalis",
            badgeColor: "#e5b869"
        };
    }
    return {
        name: "Royal Luxury",
        stayType: "5★ Palace Hotels, Luxury Villas & Private Suites",
        transportType: "Chauffeured Luxury SUV / Flight & VIP Transfers",
        mealType: "Signature Chef Tasting Menus & Royal Banquets",
        badgeColor: "#f5d089"
    };
}

function updateAILivePreview() {
    const days = Math.max(1, parseInt(document.getElementById("aiDays")?.value, 10) || 5);
    const budget = Math.max(1500, parseInt(document.getElementById("aiBudget")?.value, 10) || 25000);
    const stateEl = document.getElementById("aiState");
    const stateText = stateEl ? stateEl.options[stateEl.selectedIndex].text.replace(/^[^\w]+/, "").trim() : "All India";

    const daily = Math.round(budget / days);
    const tier = getBudgetTier(daily);

    const tierEl = document.getElementById("liveTierBadge");
    const dailyEl = document.getElementById("liveDailyBudget");
    const priceEl = document.getElementById("previewPrice");
    const metaEl = document.getElementById("liveMetaLine");

    if (tierEl) tierEl.innerText = tier.name;
    if (dailyEl) dailyEl.innerText = `₹${daily.toLocaleString("en-IN")} / day`;
    if (priceEl) priceEl.innerText = `₹${budget.toLocaleString("en-IN")}`;
    if (metaEl) metaEl.innerText = `${days} ${days === 1 ? "Day" : "Days"} • ${stateText}`;
}

async function handleAIPlanSubmit(e) {
    e.preventDefault();

    const name = (document.getElementById("aiTravelerName")?.value || "Traveler").trim();
    const category = document.getElementById("aiCategory")?.value || "all";
    const days = Math.max(1, Math.min(30, parseInt(document.getElementById("aiDays")?.value, 10) || 5));
    const budget = Math.max(500, parseInt(document.getElementById("aiBudget")?.value, 10) || 25000);
    const state = document.getElementById("aiState")?.value || "india";
    const includeHotels = (document.getElementById("aiIncludeHotels")?.value || "yes") === "yes";
    const hotelTier = document.getElementById("aiHotelTier")?.value || "auto";
    const targetPlace = (document.getElementById("aiTargetPlace")?.value || "").trim();

    selectedDayHotels = {};
    selectedHotelName = null;

    const btn = document.getElementById("aiGenerateBtn");
    const originalBtnHTML = btn ? btn.innerHTML : "";
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span>✦ Gemini AI Crafting Your Journey...</span>`;
    }

    let plan = null;
    let aiSource = "built-in-ml-nlp";

    // 1. Try Python ML/NLP/Gemini Microservice, local Node backend, and deployed backend (25s timeout for Gemini)
    const aiEndpoints = [];
    if (typeof CONFIG !== "undefined" && CONFIG.AI_URL) {
        aiEndpoints.push(`${CONFIG.AI_URL}/api/ai-plan`);
    }
    aiEndpoints.push("http://localhost:5000/api/ai-plan");
    if (typeof CONFIG !== "undefined" && CONFIG.BASE_URL && !CONFIG.BASE_URL.includes("localhost:5000")) {
        aiEndpoints.push(`${CONFIG.BASE_URL}/api/ai-plan`);
    }

    for (const endpoint of aiEndpoints) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 25000);
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, category, days, budget, state, includeHotels, hotelTier, targetPlace }),
                signal: controller.signal
            });
            clearTimeout(timer);
            if (res.ok) {
                const data = await res.json();
                if (data && data.plan && (data.source === "gemini-ai" || String(data.source).startsWith("python-ml-nlp"))) {
                    aiSource = data.source;
                    plan = normalizeBackendPlan(data.plan, { name, category, days, budget, state, includeHotels, hotelTier, targetPlace });
                    break;
                }
            }
        } catch (err) {
            // Try next endpoint or fall back to built-in engine
        }
    }

    // 2. Built-in Intelligent AI Budget Engine (always works offline & online)
    if (!plan) {
        plan = buildSmartAIPlan({ name, category, days, budget, state, includeHotels, hotelTier, targetPlace });
    } else {
        plan.includeHotels = includeHotels;
        if (includeHotels && (!plan.suggestedHotels || plan.suggestedHotels.length === 0)) {
            plan.suggestedHotels = buildFallbackHotels(plan.suggestedPlaces, plan.budgetBreakdown.stay, days, hotelTier);
        }
    }

    plan.aiSource = aiSource;
    plan.targetPlace = targetPlace;
    ensureDayDetails(plan, hotelTier);
    currentAIPlan = plan;
    selectedDayHotels = {};
    plan.itinerary.forEach((_, idx) => {
        selectedDayHotels[idx] = plan.includeHotels !== false ? 1 : -1;
    });

    renderAIPlanResult(plan);
    recalculateFinalTripSummary();
    setAIStepProgress(2);

    if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalBtnHTML;
    }

    const resultEl = document.getElementById("aiResultSection");
    if (resultEl) {
        resultEl.style.display = "block";
        resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function normalizeBackendPlan(raw, input) {
    const tier = getBudgetTier(Math.round(input.budget / input.days));
    const stateLabel = formatStateLabel(input.state);
    return {
        travelerName: input.name,
        category: input.category,
        categoryLabel: CATEGORY_LABELS[input.category] || "Mixed Explorer",
        days: input.days,
        budget: input.budget,
        dailyBudget: Math.round(input.budget / input.days),
        state: input.state,
        stateLabel,
        tierName: raw.tierName || tier.name,
        tier,
        summary: raw.summary || `Curated ${input.days}-day ${CATEGORY_LABELS[input.category] || ""} expedition across ${stateLabel} optimized for ₹${input.budget.toLocaleString("en-IN")}.`,
        budgetBreakdown: raw.budgetBreakdown || computeBudgetBreakdown(input.budget, input.category),
        suggestedPlaces: (raw.suggestedPlaces || []).map(p => ({
            ...p,
            image: typeof getPlaceImage === "function" ? getPlaceImage({ name: p.title, title: p.title, state: p.state, category: p.category }) : "images/tajmahal.jpg"
        })),
        includeHotels: input.includeHotels !== false,
        suggestedHotels: raw.suggestedHotels || [],
        itinerary: raw.itinerary || [],
        essentials: raw.essentials || buildPackingEssentials(input.state, input.category, input.days)
    };
}

function formatStateLabel(stateKey) {
    if (!stateKey || stateKey === "india") return "All India (Pan-India)";
    return stateKey.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function computeBudgetBreakdown(budget, category) {
    // Smart category-weighted budget allocation
    let weights = { stay: 0.35, transport: 0.25, food: 0.20, activities: 0.12, buffer: 0.08 };
    if (category === "solo") weights = { stay: 0.28, transport: 0.30, food: 0.22, activities: 0.12, buffer: 0.08 };
    if (category === "couple" || category === "heritage") weights = { stay: 0.40, transport: 0.22, food: 0.18, activities: 0.12, buffer: 0.08 };
    if (category === "adventure") weights = { stay: 0.30, transport: 0.28, food: 0.18, activities: 0.16, buffer: 0.08 };

    const stay = Math.round(budget * weights.stay);
    const transport = Math.round(budget * weights.transport);
    const food = Math.round(budget * weights.food);
    const activities = Math.round(budget * weights.activities);
    const buffer = Math.max(0, budget - (stay + transport + food + activities));

    return { stay, transport, food, activities, buffer };
}

function getCandidatePlaces(state, category) {
    const clean = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const targetStateClean = clean(state);

    // Combine INITIAL_PLACES / live places + extended India states
    const basePlaces = (typeof places !== "undefined" && Array.isArray(places)) ? [...places] : [];
    const extendedList = [];
    Object.entries(INDIA_EXTENDED_PLACES).forEach(([stKey, items]) => {
        items.forEach(item => {
            extendedList.push({
                ...item,
                name: clean(item.title),
                state: stKey,
                image: typeof getPlaceImage === "function" ? getPlaceImage({ state: stKey, category: item.category }) : "images/tajmahal.jpg"
            });
        });
    });

    const allPool = [...basePlaces, ...extendedList];

    // Filter by state (unless Pan-India)
    let stateFiltered = state === "india"
        ? allPool
        : allPool.filter(p => {
            const pState = clean(p.state);
            return pState === targetStateClean || pState.includes(targetStateClean) || targetStateClean.includes(pState);
        });

    if (stateFiltered.length === 0) {
        stateFiltered = allPool;
    }

    // Score by category match + rating
    const catMap = {
        heritage: ["heritage", "fort", "palace", "monument"],
        nature: ["nature", "wildlife", "forest", "lake"],
        adventure: ["adventure", "mountain", "pass", "trek"],
        spiritual: ["spiritual", "religious", "temple", "shrine"],
        coastal: ["coastal", "beach", "backwater", "island"],
        solo: ["adventure", "nature", "heritage", "coastal"],
        family: ["heritage", "nature", "coastal", "spiritual"],
        couple: ["coastal", "heritage", "nature"]
    };

    const keywords = catMap[category] || [];
    const scored = stateFiltered.map(p => {
        const pCat = (p.category || "").toLowerCase();
        const pDesc = (p.description || "").toLowerCase();
        let score = p.rating || 4.8;
        if (keywords.some(k => pCat.includes(k) || pDesc.includes(k))) {
            score += 2.0;
        }
        return { ...p, _score: score };
    });

    scored.sort((a, b) => b._score - a._score);

    // Deduplicate by title
    const seen = new Set();
    const unique = [];
    for (const item of scored) {
        const key = (item.title || item.name || "").toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }
    return unique;
}

function getPlaceCostFactor(place, dayIdx, totalDays) {
    const text = `${place?.title || ""} ${place?.city || ""} ${place?.state || ""} ${place?.category || ""}`.toLowerCase();
    let placeFactor = 1.0;
    if (/ladakh|andaman|udaipur|jaisalmer|kerala|alleppey|kanha|goa/.test(text)) placeFactor = 1.18;
    else if (/spiti|manali|coorg|darjeeling|sikkim|taj|jaipur|kutch/.test(text)) placeFactor = 1.08;
    else if (/varanasi|rishikesh|hampi|puri|mainpat|sirpur|chhattisgarh|odisha/.test(text)) placeFactor = 0.86;

    // Day-role variation: Day 1 has higher arrival transit; middle days have higher activity/sightseeing; last day is lighter
    let travelMult = 1.0;
    let activityMult = 1.0;
    let stayMult = 1.0;
    if (dayIdx === 0) {
        travelMult = 1.28;
        activityMult = 0.85;
        stayMult = 1.05;
    } else if (dayIdx === totalDays - 1 && totalDays > 1) {
        travelMult = 1.15;
        activityMult = 0.72;
        stayMult = 0.82;
    } else {
        const wave = ((dayIdx % 3) - 1) * 0.12; // -0.12, 0, +0.12
        travelMult = 0.85 + wave;
        activityMult = 1.15 - wave * 0.5;
        stayMult = 1.0 + wave * 0.6;
    }

    return {
        placeFactor,
        travelMult: placeFactor * travelMult,
        activityMult: placeFactor * activityMult,
        stayMult: placeFactor * stayMult
    };
}

function buildFallbackHotels(suggestedPlaces, stayBudget, days, hotelTier) {
    const baseNight = Math.max(500, Math.round(stayBudget / Math.max(1, days)));
    const tierMap = {
        budget: "Budget Hostel / Homestay",
        comfort: "3★ Comfort Hotel",
        boutique: "4★ Boutique Heritage",
        luxury: "5★ Luxury Palace"
    };
    const typeLabel = tierMap[hotelTier] || (baseNight < 2500 ? "Budget Hostel / Homestay" : baseNight < 5500 ? "3★ Comfort Hotel" : "4★ Heritage Resort");

    return (suggestedPlaces || []).slice(0, 4).map((p, idx) => {
        const city = p.city || p.state || "India";
        const stateTitle = p.state || "India";
        const { stayMult } = getPlaceCostFactor(p, idx, Math.max(2, (suggestedPlaces || []).length));
        const perNight = Math.max(450, Math.round((baseNight * stayMult) / 50) * 50);
        const name = perNight >= 2500 ? `The ${city} ${typeLabel.split(" ")[0]} Retreat` : `${city} Traveler's Homestay`;
        return {
            name,
            nearPlace: p.title,
            city,
            state: stateTitle,
            type: typeLabel,
            pricePerNight: perNight,
            rating: Math.min(4.95, Number(((p.rating || 4.8) - 0.08).toFixed(2))),
            amenities: "Free Wi-Fi • Breakfast Included • Near Sightseeing Hub",
            mapQuery: `hotels near ${p.title}, ${city}, ${stateTitle}, India`
        };
    });
}

function ensureDayDetails(plan, hotelTier) {
    if (!plan || !Array.isArray(plan.itinerary)) return;
    const days = Math.max(1, plan.days || plan.itinerary.length);
    const b = plan.budgetBreakdown || computeBudgetBreakdown(plan.budget, plan.category);
    const baseTravel = Math.round((b.transport || plan.budget * 0.25) / days);
    const baseFoodAct = Math.round(((b.food || 0) + (b.activities || 0)) / days);
    const baseStay = Math.max(500, Math.round((b.stay || plan.budget * 0.35) / days));

    plan.itinerary.forEach((day, idx) => {
        const place = (plan.suggestedPlaces && plan.suggestedPlaces[idx % plan.suggestedPlaces.length]) || {};
        const city = place.city || plan.stateLabel || "India";
        const placeTitle = place.title || day.title || city;
        const { travelMult, activityMult, stayMult } = getPlaceCostFactor(place, idx, days);

        if (!day.route) day.route = `${idx === 0 ? "Arrival" : "Local Transit"} → ${placeTitle} (${city})`;
        if (!day.transitMode) day.transitMode = plan.tier?.transportType?.split(",")[0] || "Cab / Local Transit";
        if (typeof day.travelCost !== "number") day.travelCost = Math.max(200, Math.round((baseTravel * travelMult) / 25) * 25);
        if (typeof day.foodAndActivityCost !== "number") day.foodAndActivityCost = Math.max(300, Math.round((baseFoodAct * activityMult) / 25) * 25);

        const dayStay = Math.max(450, Math.round((baseStay * stayMult) / 50) * 50);
        if (!Array.isArray(day.hotelOptions) || day.hotelOptions.length === 0) {
            day.hotelOptions = [
                { name: `${city} Budget Homestay`, type: "Budget Stay", pricePerNight: Math.max(400, Math.round((dayStay * 0.65) / 50) * 50), rating: 4.4, mapQuery: `budget hotel near ${placeTitle}, ${city}` },
                { name: `The ${city} Comfort Inn`, type: "3★ Comfort Hotel", pricePerNight: dayStay, rating: 4.7, mapQuery: `hotel near ${placeTitle}, ${city}` },
                { name: `Royal ${city} Heritage Haveli`, type: "4★/5★ Luxury Stay", pricePerNight: Math.round((dayStay * 1.45) / 50) * 50, rating: 4.9, mapQuery: `luxury hotel near ${placeTitle}, ${city}` }
            ];
        }
    });
}

function buildSmartAIPlan({ name, category, days, budget, state, includeHotels = true, hotelTier = "auto", targetPlace = "" }) {
    const dailyBudget = Math.round(budget / days);
    const tier = getBudgetTier(dailyBudget);
    const stateLabel = formatStateLabel(state);
    const categoryLabel = CATEGORY_LABELS[category] || "Mixed Explorer";
    const breakdown = computeBudgetBreakdown(budget, category);

    let candidates = getCandidatePlaces(state, category);
    if (targetPlace) {
        const cleanTarget = targetPlace.toLowerCase();
        candidates.sort((a, b) => {
            const aMatch = (a.title || a.name || "").toLowerCase().includes(cleanTarget) ? 1 : 0;
            const bMatch = (b.title || b.name || "").toLowerCase().includes(cleanTarget) ? 1 : 0;
            return bMatch - aMatch;
        });
    }
    const placeCount = Math.min(candidates.length, Math.max(3, Math.min(6, Math.ceil(days / 1.5))));
    const basePlaceCost = (breakdown.activities + breakdown.transport * 0.4) / placeCount;
    const selectedPlaces = candidates.slice(0, placeCount).map((p, idx) => {
        const { placeFactor } = getPlaceCostFactor(p, idx, placeCount);
        const estCost = Math.max(250, Math.round((basePlaceCost * placeFactor) / 50) * 50);
        return {
            title: p.title || p.name,
            state: formatStateLabel(p.state),
            city: p.city || "",
            category: (p.category || categoryLabel).toUpperCase(),
            rating: p.rating || 4.9,
            bestTime: p.bestTime || "Oct - Mar",
            image: typeof getPlaceImage === "function" ? getPlaceImage(p) : (p.image || "images/tajmahal.jpg"),
            estimatedCost: estCost,
            reason: `Top-rated ${p.category || "destination"} in ${formatStateLabel(p.state)} fitting your ₹${dailyBudget.toLocaleString("en-IN")}/day ${tier.name} budget.`
        };
    });

    // Build Day-by-Day Itinerary
    const itinerary = [];
    for (let d = 1; d <= days; d++) {
        const focusPlace = selectedPlaces[(d - 1) % selectedPlaces.length];
        const prevPlace = d > 1 ? selectedPlaces[(d - 2) % selectedPlaces.length] : focusPlace;
        const placeName = focusPlace ? focusPlace.title : stateLabel;
        const cityNote = focusPlace && focusPlace.city ? ` (${focusPlace.city})` : "";
        const city = focusPlace?.city || stateLabel;
        const { travelMult, activityMult, stayMult } = getPlaceCostFactor(focusPlace, d - 1, days);
        const dailyTravel = Math.max(200, Math.round(((breakdown.transport / Math.max(1, days)) * travelMult) / 25) * 25);
        const dailyFoodAct = Math.max(300, Math.round((((breakdown.food + breakdown.activities) / Math.max(1, days)) * activityMult) / 25) * 25);
        const dailyStay = Math.max(450, Math.round(((breakdown.stay / Math.max(1, days)) * stayMult) / 50) * 50);

        let morning = "";
        let afternoon = "";
        let evening = "";

        if (d === 1) {
            morning = `Arrive in ${focusPlace?.state || stateLabel}${cityNote}. Check into your ${tier.stayType.split(",")[0]} and freshen up.`;
            afternoon = `Begin exploring ${placeName} — guided walk through iconic highlights and local landmarks.`;
            evening = `Sunset viewpoint & welcome dinner featuring authentic ${focusPlace?.state || "Indian"} cuisine.`;
        } else if (d === days) {
            morning = `Leisurely breakfast, final souvenir shopping at local artisan markets near ${placeName}.`;
            afternoon = `Optional hidden-gem visit & heritage cafe stop before checkout.`;
            evening = `Depart with unforgettable memories & zero budget overrun via ${tier.transportType.split(",")[0]}.`;
        } else {
            morning = `Early morning visit to ${placeName}${cityNote} to beat crowds and capture golden-hour views.`;
            afternoon = `Explore nearby cultural bazaars, museums, or scenic trails with local lunch.`;
            evening = `Relaxed evening cultural experience, local street walk, and dinner at ${tier.mealType.split("&")[0]}.`;
        }

        const routeStr = d === 1
            ? `Arrival → ${placeName} (${city})`
            : `${prevPlace?.city || stateLabel} → ${placeName} (${city})`;

        const dayHotels = [
            { name: `${city} Budget Homestay`, type: "Budget Stay", pricePerNight: Math.max(600, Math.round(dailyStay * 0.65)), rating: 4.4, mapQuery: `budget hotel near ${placeName}, ${city}, ${stateLabel}` },
            { name: `The ${city} Comfort Inn`, type: "3★ Comfort Hotel", pricePerNight: dailyStay, rating: 4.7, mapQuery: `hotel near ${placeName}, ${city}, ${stateLabel}` },
            { name: `Royal ${city} Heritage Haveli`, type: "4★/5★ Luxury Stay", pricePerNight: Math.round(dailyStay * 1.45), rating: 4.9, mapQuery: `luxury hotel near ${placeName}, ${city}, ${stateLabel}` }
        ];

        itinerary.push({
            day: d,
            title: d === 1 ? `Arrival & ${placeName}` : (d === days ? `Farewell & Departure from ${placeName}` : `Discover ${placeName}`),
            route: routeStr,
            transitMode: tier.transportType.split(",")[0],
            travelCost: dailyTravel,
            foodAndActivityCost: dailyFoodAct,
            morning,
            afternoon,
            evening,
            stay: dayHotels[1].name,
            meals: tier.mealType,
            dailyCost: dailyBudget,
            hotelOptions: dayHotels
        });
    }

    const essentials = buildPackingEssentials(state, category, days);
    const suggestedHotels = includeHotels ? buildFallbackHotels(selectedPlaces, breakdown.stay, days, hotelTier) : [];

    return {
        travelerName: name,
        category,
        categoryLabel,
        days,
        budget,
        dailyBudget,
        state,
        stateLabel,
        tierName: tier.name,
        tier,
        includeHotels,
        summary: `Namaste ${name}! Our AI Concierge has crafted a ${days}-day ${categoryLabel} journey across ${stateLabel} tailored to your ₹${budget.toLocaleString("en-IN")} budget (${tier.name} tier at ₹${dailyBudget.toLocaleString("en-IN")}/day).`,
        budgetBreakdown: breakdown,
        suggestedPlaces: selectedPlaces,
        suggestedHotels,
        itinerary,
        essentials
    };
}

function buildPackingEssentials(state, category, days) {
    const s = (state || "").toLowerCase();
    const c = (category || "").toLowerCase();

    const docs = [
        "Original Aadhaar / Passport / Driving License (+ digital copy in phone)",
        "Hotel, Train/Flight & Entry Ticket confirmations (offline PDF)",
        "UPI apps + Emergency Cash (₹2,000–₹5,000 in small denominations)",
        "Travel Insurance & Emergency Contact Card"
    ];

    const clothing = [];
    if (["ladakh", "himachal pradesh", "uttarakhand", "jammu & kashmir", "sikkim"].some(k => s.includes(k)) || c === "adventure") {
        clothing.push("Thermal innerwear, fleece jacket & windproof outer shell");
        clothing.push("Woolen cap, gloves, warm socks & UV sunglasses");
        clothing.push("Sturdy waterproof trekking shoes with good grip");
    } else if (["kerala", "goa", "odisha", "andaman & nicobar"].some(k => s.includes(k)) || c === "coastal") {
        clothing.push("Breathable cotton/linen outfits & swimwear");
        clothing.push("Flip-flops / water sandals & wide-brim sun hat");
        clothing.push("Light rain poncho / compact umbrella");
    } else {
        clothing.push(`${Math.min(days, 7)} sets of comfortable breathable clothing + 1 light jacket`);
        clothing.push("Comfortable walking sneakers (essential for forts & city walks)");
        clothing.push("Sunglasses, cap/hat & a light scarf/shawl");
    }

    if (c === "spiritual" || ["uttar pradesh", "odisha", "uttarakhand"].some(k => s.includes(k))) {
        clothing.push("Modest traditional attire & easy slip-on footwear for temple visits");
    }

    const health = [
        "Personal prescription medicines + basic first-aid (band-aids, pain relief, ORS)",
        "Sunscreen (SPF 50+), lip balm & moisturizer",
        "Hand sanitizer, wet wipes & mosquito repellent",
        "Reusable insulated water bottle (stay hydrated)"
    ];
    if (["ladakh", "himachal pradesh", "sikkim"].some(k => s.includes(k))) {
        health.push("Altitude sickness tablets (consult doctor) & glucose/energy bars");
    }

    const tech = [
        "20,000mAh Power Bank + fast charging cables & universal adapter",
        "Offline Google Maps downloaded for your destination region",
        "Daypack / anti-theft sling bag for daily sightseeing",
        "Ziplock pouches for electronics, wet clothes & documents"
    ];

    return [
        { category: "🪪 Documents & Money", items: docs },
        { category: "👕 Clothing & Footwear", items: clothing },
        { category: "🩺 Health & Safety", items: health },
        { category: "🔋 Tech & Travel Gear", items: tech }
    ];
}

function renderAIPlanResult(plan) {
    const container = document.getElementById("aiResultSection");
    if (!container) return;

    const b = plan.budgetBreakdown;
    const total = Math.max(1, plan.budget);
    const pct = (val) => Math.round((val / total) * 100);

    const waSummary = encodeURIComponent(
        `✦ TravelBharat AI Journey Chart ✦\n` +
        `Traveler: ${plan.travelerName}\n` +
        `Destination: ${plan.stateLabel}\n` +
        `Category: ${plan.categoryLabel}\n` +
        `Duration: ${plan.days} Days | Budget: ₹${plan.budget.toLocaleString("en-IN")} (${plan.tierName})\n\n` +
        `Top Places: ${plan.suggestedPlaces.map(p => p.title).join(", ")}\n\n` +
        `Please help me book this AI-curated itinerary!`
    );

    container.innerHTML = `
        <div class="ai-dossier" id="aiPrintableDossier">
            <!-- Dossier Header & Download Actions -->
            <div class="ai-dossier-header">
                <div>
                    <span class="gold-badge" style="margin-bottom: 10px;">
                        ${(plan.aiSource || "").includes("gemini") ? "✦ Powered by Google Gemini AI" : "✦ Smart ML / NLP Journey Chart"}
                    </span>
                    <h3 class="ai-dossier-title">${escapeHTML(plan.travelerName)}'s ${escapeHTML(plan.targetPlace || plan.stateLabel)} Expedition</h3>
                    <p class="ai-dossier-summary">${escapeHTML(plan.summary)}</p>
                </div>
                <div class="ai-download-actions no-print">
                    <a id="aiWaShareLink" href="https://wa.me/917489771078?text=${waSummary}" target="_blank" class="btn-outline ai-action-btn">
                        <span>💬 Share on WhatsApp</span>
                    </a>
                </div>
            </div>

            <!-- Key Summary Pills -->
            <div class="ai-summary-strip">
                <div class="ai-stat-pill">
                    <span class="ai-stat-k">Traveler</span>
                    <span class="ai-stat-v">${escapeHTML(plan.travelerName)}</span>
                </div>
                <div class="ai-stat-pill">
                    <span class="ai-stat-k">Category</span>
                    <span class="ai-stat-v">${escapeHTML(plan.categoryLabel)}</span>
                </div>
                <div class="ai-stat-pill">
                    <span class="ai-stat-k">Duration</span>
                    <span class="ai-stat-v">${plan.days} ${plan.days === 1 ? "Day" : "Days"}</span>
                </div>
                <div class="ai-stat-pill">
                    <span class="ai-stat-k">Total Budget</span>
                    <span class="ai-stat-v" style="color: var(--gold-primary);">₹${plan.budget.toLocaleString("en-IN")}</span>
                </div>
                <div class="ai-stat-pill">
                    <span class="ai-stat-k">AI Tier</span>
                    <span class="ai-stat-v" style="color: var(--emerald-regal);">${escapeHTML(plan.tierName)}</span>
                </div>
            </div>

            <!-- 1. BUDGET ALLOCATION CHART -->
            <div class="ai-block">
                <div class="ai-block-head">
                    <h4>📊 Smart Budget Allocation Chart</h4>
                    <span class="ai-block-sub">₹${plan.dailyBudget.toLocaleString("en-IN")} / day average</span>
                </div>
                <div class="ai-stacked-bar" aria-label="Budget Allocation Bar">
                    <div style="width: ${pct(b.stay)}%; background: #e5b869;" title="Stay ${pct(b.stay)}%"></div>
                    <div style="width: ${pct(b.transport)}%; background: #38bdf8;" title="Transport ${pct(b.transport)}%"></div>
                    <div style="width: ${pct(b.food)}%; background: #10b981;" title="Food ${pct(b.food)}%"></div>
                    <div style="width: ${pct(b.activities)}%; background: #818cf8;" title="Activities ${pct(b.activities)}%"></div>
                    <div style="width: ${pct(b.buffer)}%; background: #f43f5e;" title="Buffer ${pct(b.buffer)}%"></div>
                </div>
                <div class="ai-budget-grid">
                    <div class="ai-budget-item">
                        <span class="dot" style="background:#e5b869;"></span>
                        <div>
                            <div class="b-label">Stay &amp; Lodging (${pct(b.stay)}%)</div>
                            <div class="b-val">₹${b.stay.toLocaleString("en-IN")}</div>
                            <div class="b-note">${escapeHTML(plan.tier.stayType)}</div>
                        </div>
                    </div>
                    <div class="ai-budget-item">
                        <span class="dot" style="background:#38bdf8;"></span>
                        <div>
                            <div class="b-label">Transport &amp; Transit (${pct(b.transport)}%)</div>
                            <div class="b-val">₹${b.transport.toLocaleString("en-IN")}</div>
                            <div class="b-note">${escapeHTML(plan.tier.transportType)}</div>
                        </div>
                    </div>
                    <div class="ai-budget-item">
                        <span class="dot" style="background:#10b981;"></span>
                        <div>
                            <div class="b-label">Food &amp; Dining (${pct(b.food)}%)</div>
                            <div class="b-val">₹${b.food.toLocaleString("en-IN")}</div>
                            <div class="b-note">${escapeHTML(plan.tier.mealType)}</div>
                        </div>
                    </div>
                    <div class="ai-budget-item">
                        <span class="dot" style="background:#818cf8;"></span>
                        <div>
                            <div class="b-label">Sightseeing &amp; Tickets (${pct(b.activities)}%)</div>
                            <div class="b-val">₹${b.activities.toLocaleString("en-IN")}</div>
                            <div class="b-note">Monument passes, safaris &amp; local guides</div>
                        </div>
                    </div>
                    <div class="ai-budget-item">
                        <span class="dot" style="background:#f43f5e;"></span>
                        <div>
                            <div class="b-label">Emergency Buffer (${pct(b.buffer)}%)</div>
                            <div class="b-val">₹${b.buffer.toLocaleString("en-IN")}</div>
                            <div class="b-note">Safety reserve for unexpected expenses</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 2. AI SUGGESTED BEST PLACES -->
            <div class="ai-block">
                <div class="ai-block-head">
                    <h4>📍 Best Suggested Places for Your Budget</h4>
                    <span class="ai-block-sub">Top ${plan.suggestedPlaces.length} AI-matched destinations</span>
                </div>
                <div class="ai-places-grid">
                    ${plan.suggestedPlaces.map(p => `
                        <div class="ai-place-card">
                            <img src="${p.image || 'images/tajmahal.jpg'}" alt="${escapeHTML(p.title)}" onerror="this.src='images/tajmahal.jpg'">
                            <div class="ai-place-body">
                                <div class="ai-place-meta">
                                    <span>${escapeHTML(p.city ? p.city + ', ' : '')}${escapeHTML(p.state)}</span>
                                    <span style="color: var(--gold-primary);">★ ${(p.rating || 4.9).toFixed(2)}</span>
                                </div>
                                <h5>${escapeHTML(p.title)}</h5>
                                <p>${escapeHTML(p.reason)}</p>
                                <div class="ai-place-cost">Est. Activity &amp; Local Transit: <strong>₹${(p.estimatedCost || 0).toLocaleString("en-IN")}</strong></div>
                                ${plan.includeHotels !== false ? `<button type="button" class="ai-pill-btn" style="margin-top:8px; width:100%;" onclick="focusMapLocation('${escapeHTML((p.title + ' ' + (p.city || '') + ' ' + p.state).replace(/'/g, ''))}')">📍 View on Map</button>` : ""}
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>

            ${(plan.includeHotels !== false && plan.suggestedHotels && plan.suggestedHotels.length > 0) ? `
            <!-- 2B. INTERACTIVE DESTINATION & HOTEL MAP -->
            <div class="ai-block">
                <div class="ai-block-head">
                    <h4>🗺️ Interactive Place &amp; Hotel Map</h4>
                    <span class="ai-block-sub">Tap "📍 Map" on any place or day below to locate hotels</span>
                </div>

                <div class="ai-map-wrapper no-print">
                    <div class="ai-map-bar">
                        <span id="aiMapLabel">📍 Showing: ${escapeHTML(plan.suggestedHotels[0].mapQuery || (plan.suggestedPlaces[0]?.title + ", " + plan.stateLabel))}</span>
                        <a id="aiMapExternalLink" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(plan.suggestedHotels[0].mapQuery || plan.stateLabel)}" target="_blank" class="ai-pill-btn" style="text-decoration:none;">Open in Google Maps ↗</a>
                    </div>
                    <iframe
                        id="aiMapFrame"
                        class="ai-map-iframe"
                        loading="lazy"
                        referrerpolicy="no-referrer-when-downgrade"
                        src="https://maps.google.com/maps?q=${encodeURIComponent(plan.suggestedHotels[0].mapQuery || plan.stateLabel)}&t=&z=13&ie=UTF8&iwloc=&output=embed"
                        title="TravelBharat Interactive Hotel & Place Map">
                    </iframe>
                </div>
            </div>
            ` : ""}

            <!-- 3. DAY-BY-DAY JOURNEY CHART (WITH PER-DAY ROUTE COST & HOTEL SELECTION) -->
            <div class="ai-block">
                <div class="ai-block-head">
                    <h4>🗓️ Complete ${plan.days}-Day Journey Chart &amp; Per-Day Hotel Selector</h4>
                    <span class="ai-block-sub">Choose your hotel for each day — Final Trip Cost updates live</span>
                </div>
                <div class="ai-itinerary-list">
                    ${plan.itinerary.map((day, idx) => {
                        const chosenIdx = selectedDayHotels[idx] !== undefined ? selectedDayHotels[idx] : (plan.includeHotels !== false ? 1 : -1);
                        const chosenHotel = chosenIdx >= 0 && day.hotelOptions ? day.hotelOptions[chosenIdx] : null;
                        const dayHotelCost = chosenHotel ? (chosenHotel.pricePerNight || 0) : 0;
                        const dayTotal = dayHotelCost + (day.travelCost || 0) + (day.foodAndActivityCost || 0);
                        return `
                        <div class="ai-day-card">
                            <div class="ai-day-badge">Day ${day.day}</div>
                            <div class="ai-day-content">
                                <div class="ai-day-top">
                                    <h5>${escapeHTML(day.title)}</h5>
                                    <span class="ai-day-cost" id="aiDayTotal-${idx}">Day Total: ₹${dayTotal.toLocaleString("en-IN")}</span>
                                </div>

                                <div class="ai-route-strip">
                                    <span><strong>🛣️ Route:</strong> ${escapeHTML(day.route || day.title)}</span>
                                    <span><strong>🚕 Transit:</strong> ${escapeHTML(day.transitMode || "Local Cab/Bus")}</span>
                                    <span class="ai-route-cost"><strong>Route Cost:</strong> ₹${(day.travelCost || 0).toLocaleString("en-IN")}</span>
                                </div>

                                <div class="ai-day-slots">
                                    <div><strong>🌅 Morning:</strong> ${escapeHTML(day.morning)}</div>
                                    <div><strong>☀️ Afternoon:</strong> ${escapeHTML(day.afternoon)}</div>
                                    <div><strong>🌙 Evening:</strong> ${escapeHTML(day.evening)}</div>
                                </div>

                                <div class="ai-day-hotel-picker no-print">
                                    <label for="dayHotelSelect-${idx}"><strong>🏨 Choose Day ${day.day} Hotel:</strong></label>
                                    <div class="ai-day-hotel-controls">
                                        <select id="dayHotelSelect-${idx}" class="ai-select ai-day-hotel-select" onchange="onDayHotelChange(${idx}, this.value)">
                                            ${(day.hotelOptions || []).map((opt, oIdx) => `
                                                <option value="${oIdx}" ${chosenIdx === oIdx ? "selected" : ""}>
                                                    ${escapeHTML(opt.name)} (${escapeHTML(opt.type)}) — ₹${(opt.pricePerNight || 0).toLocaleString("en-IN")}/night ★${opt.rating || 4.6}
                                                </option>
                                            `).join("")}
                                            <option value="-1" ${chosenIdx === -1 ? "selected" : ""}>Own Stay / No Hotel Needed (₹0)</option>
                                        </select>
                                        <button type="button" class="ai-pill-btn" onclick="focusDayHotelOnMap(${idx})">📍 Map</button>
                                    </div>
                                </div>

                                <div class="ai-day-footer">
                                    <span id="aiDayHotelLabel-${idx}">🏨 Selected Stay: ${chosenHotel ? escapeHTML(chosenHotel.name) + " (₹" + dayHotelCost.toLocaleString("en-IN") + ")" : "Own Stay (₹0)"}</span>
                                    <span>🍽️ Meals &amp; Entry: ₹${(day.foodAndActivityCost || 0).toLocaleString("en-IN")}</span>
                                </div>
                            </div>
                        </div>
                    `}).join("")}
                </div>

                <!-- SUBMIT & FINALIZE DAY-BY-DAY HOTELS WITHIN BUDGET -->
                <div class="ai-finalize-bar no-print">
                    <div>
                        <strong>Ready with your Day-by-Day Hotels?</strong>
                        <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 2px;">Submit to lock your final trip plan &amp; auto-balance costs strictly within your ₹${plan.budget.toLocaleString("en-IN")} budget.</p>
                    </div>
                    <button type="button" class="btn-gold ai-action-btn" onclick="finalizeBudgetTrip()">
                        <span>✦ Submit &amp; Finalize Budget Trip</span>
                        <span>→</span>
                    </button>
                </div>

                <!-- FINAL CONFIRMED TRIP PLAN & COST SUMMARY -->
                <div class="ai-final-summary-card" id="aiFinalTripSummary">
                    <!-- Populated live by recalculateFinalTripSummary() -->
                </div>
            </div>

            <!-- 4. NECESSARY THINGS TO KEEP WITH SELF -->
            <div class="ai-block">
                <div class="ai-block-head">
                    <h4>🎒 Necessary Things to Keep With Yourself</h4>
                    <span class="ai-block-sub">Smart packing checklist tailored to ${escapeHTML(plan.stateLabel)}</span>
                </div>
                <div class="ai-essentials-grid">
                    ${plan.essentials.map(group => `
                        <div class="ai-essential-card">
                            <h5>${escapeHTML(group.category)}</h5>
                            <ul>
                                ${group.items.map(item => `
                                    <li>
                                        <label class="ai-check-label">
                                            <input type="checkbox">
                                            <span>${escapeHTML(item)}</span>
                                        </label>
                                    </li>
                                `).join("")}
                            </ul>
                        </div>
                    `).join("")}
                </div>
            </div>
        </div>
    `;
}

function onDayHotelChange(dayIdx, optionValue) {
    selectedDayHotels[dayIdx] = parseInt(optionValue, 10);
    if (currentAIPlan) {
        currentAIPlan.isFinalized = false;
        currentAIPlan.optimizationNote = "";
    }
    recalculateFinalTripSummary();
}

function finalizeBudgetTrip() {
    if (!currentAIPlan || !Array.isArray(currentAIPlan.itinerary)) return;
    const plan = currentAIPlan;
    const targetBudget = plan.budget;
    const adjustedDays = [];

    const calcTotals = () => {
        let hTotal = 0;
        let rTotal = 0;
        let fTotal = 0;
        plan.itinerary.forEach((day, idx) => {
            const cIdx = selectedDayHotels[idx] !== undefined ? selectedDayHotels[idx] : -1;
            const opt = cIdx >= 0 && day.hotelOptions ? day.hotelOptions[cIdx] : null;
            hTotal += opt ? (opt.pricePerNight || 0) : 0;
            rTotal += day.travelCost || 0;
            fTotal += day.foodAndActivityCost || 0;
        });
        return { hTotal, rTotal, fTotal, grand: hTotal + rTotal + fTotal };
    };

    let totals = calcTotals();

    // Step 1: If over budget, optimize transit & food/activities down to smart budget minimums
    if (totals.grand > targetBudget) {
        const minTravelPerDay = 300;
        const minFoodActPerDay = 450;
        const neededReduction = totals.grand - targetBudget;
        const reducibleTravel = Math.max(0, totals.rTotal - minTravelPerDay * plan.itinerary.length);
        const reducibleFood = Math.max(0, totals.fTotal - minFoodActPerDay * plan.itinerary.length);
        const totalReducible = reducibleTravel + reducibleFood;

        if (totalReducible > 0) {
            const ratio = Math.min(1, neededReduction / totalReducible);
            plan.itinerary.forEach((day) => {
                const tCut = Math.round(Math.max(0, (day.travelCost || 0) - minTravelPerDay) * ratio);
                const fCut = Math.round(Math.max(0, (day.foodAndActivityCost || 0) - minFoodActPerDay) * ratio);
                if (tCut > 0) {
                    day.travelCost = Math.max(minTravelPerDay, (day.travelCost || 0) - tCut);
                    day.transitMode = "Budget Rail / Bus / Shared Auto";
                }
                if (fCut > 0) {
                    day.foodAndActivityCost = Math.max(minFoodActPerDay, (day.foodAndActivityCost || 0) - fCut);
                }
            });
        }
        totals = calcTotals();
    }

    // Step 2: If still over budget, step down expensive per-day hotels to fit strictly within targetBudget
    let guard = 0;
    while (totals.grand > targetBudget && guard < plan.itinerary.length * 4) {
        guard++;
        let bestDayToStepDown = -1;
        let maxSaving = 0;

        plan.itinerary.forEach((day, idx) => {
            const cIdx = selectedDayHotels[idx];
            if (cIdx > 0 && day.hotelOptions && day.hotelOptions[cIdx]) {
                const curPrice = day.hotelOptions[cIdx].pricePerNight || 0;
                const nextPrice = day.hotelOptions[cIdx - 1].pricePerNight || 0;
                const saving = curPrice - nextPrice;
                if (saving > maxSaving) {
                    maxSaving = saving;
                    bestDayToStepDown = idx;
                }
            }
        });

        if (bestDayToStepDown !== -1) {
            selectedDayHotels[bestDayToStepDown] -= 1;
            const selEl = document.getElementById(`dayHotelSelect-${bestDayToStepDown}`);
            if (selEl) selEl.value = String(selectedDayHotels[bestDayToStepDown]);
            adjustedDays.push(`Day ${bestDayToStepDown + 1}`);
            totals = calcTotals();
        } else {
            // If even lowest hotel tier exceeds budget, cap non-hotel costs proportionally so grand <= budget
            const remainingForNonHotel = Math.max(0, targetBudget - totals.hTotal);
            const currentNonHotel = Math.max(1, totals.rTotal + totals.fTotal);
            const scale = Math.min(1, remainingForNonHotel / currentNonHotel);
            plan.itinerary.forEach((day) => {
                day.travelCost = Math.floor((day.travelCost || 0) * scale);
                day.foodAndActivityCost = Math.floor((day.foodAndActivityCost || 0) * scale);
            });
            break;
        }
    }

    totals = calcTotals();
    plan.isFinalized = true;
    if (adjustedDays.length > 0) {
        const uniqueDays = [...new Set(adjustedDays)].join(", ");
        plan.optimizationNote = `AI Budget Optimizer adjusted stays on ${uniqueDays} & transit options so your final trip stays 100% within your ₹${targetBudget.toLocaleString("en-IN")} budget.`;
    } else {
        const saved = Math.max(0, targetBudget - totals.grand);
        plan.optimizationNote = `Confirmed! All your chosen per-day hotels & route costs fit strictly within your ₹${targetBudget.toLocaleString("en-IN")} budget (Buffer/Savings: ₹${saved.toLocaleString("en-IN")}).`;
    }

    recalculateFinalTripSummary();
    setAIStepProgress(3);
    const summaryEl = document.getElementById("aiFinalTripSummary");
    if (summaryEl) {
        summaryEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

function focusDayHotelOnMap(dayIdx) {
    if (!currentAIPlan || !currentAIPlan.itinerary || !currentAIPlan.itinerary[dayIdx]) return;
    const day = currentAIPlan.itinerary[dayIdx];
    const chosenIdx = selectedDayHotels[dayIdx];
    const opt = chosenIdx >= 0 && day.hotelOptions ? day.hotelOptions[chosenIdx] : null;
    const query = opt?.mapQuery || `${day.route || day.title}, ${currentAIPlan.stateLabel}`;
    focusMapLocation(query);
}

function recalculateFinalTripSummary() {
    if (!currentAIPlan) return;
    const plan = currentAIPlan;

    let totalHotelCost = 0;
    let totalRouteCost = 0;
    let totalFoodActCost = 0;
    const daySummaries = [];

    plan.itinerary.forEach((day, idx) => {
        const chosenIdx = selectedDayHotels[idx] !== undefined ? selectedDayHotels[idx] : -1;
        const chosenHotel = chosenIdx >= 0 && day.hotelOptions ? day.hotelOptions[chosenIdx] : null;
        const hotelCost = chosenHotel ? (chosenHotel.pricePerNight || 0) : 0;
        const routeCost = day.travelCost || 0;
        const foodActCost = day.foodAndActivityCost || 0;
        const dayTotal = hotelCost + routeCost + foodActCost;

        totalHotelCost += hotelCost;
        totalRouteCost += routeCost;
        totalFoodActCost += foodActCost;

        day.stay = chosenHotel ? `${chosenHotel.name} (₹${hotelCost.toLocaleString("en-IN")})` : "Own Stay (₹0)";

        const dayTotalEl = document.getElementById(`aiDayTotal-${idx}`);
        const dayHotelLabelEl = document.getElementById(`aiDayHotelLabel-${idx}`);
        if (dayTotalEl) dayTotalEl.innerText = `Day Total: ₹${dayTotal.toLocaleString("en-IN")}`;
        if (dayHotelLabelEl) {
            dayHotelLabelEl.innerText = `🏨 Selected Stay: ${chosenHotel ? chosenHotel.name + " (₹" + hotelCost.toLocaleString("en-IN") + ")" : "Own Stay (₹0)"}`;
        }

        daySummaries.push({
            day: day.day,
            route: day.route || day.title,
            routeCost,
            hotelName: chosenHotel ? chosenHotel.name : "Own Stay",
            hotelCost,
            dayTotal
        });
    });

    const grandTotal = totalHotelCost + totalRouteCost + totalFoodActCost;
    const diff = plan.budget - grandTotal;
    const withinBudget = diff >= 0;

    plan.finalTotals = { totalHotelCost, totalRouteCost, totalFoodActCost, grandTotal, diff };

    const summaryEl = document.getElementById("aiFinalTripSummary");
    if (summaryEl) {
        summaryEl.innerHTML = `
            <div class="ai-final-head">
                <div>
                    <span class="gold-badge" style="margin-bottom:6px;">
                        ${plan.isFinalized ? "✓ Finalized & Budget-Verified Trip Plan" : "✦ Live Trip Cost Preview"}
                    </span>
                    <h4>Complete Cost &amp; Stay Summary</h4>
                </div>
                <span class="ai-budget-status ${withinBudget ? "ok" : "warn"}">
                    ${withinBudget
                        ? `✓ Within Budget (Save ₹${diff.toLocaleString("en-IN")})`
                        : `⚠ Over Budget by ₹${Math.abs(diff).toLocaleString("en-IN")}`}
                </span>
            </div>

            ${plan.optimizationNote ? `<div class="ai-optimization-banner">✦ ${escapeHTML(plan.optimizationNote)}</div>` : ""}

            <div class="ai-final-metrics">
                <div class="ai-final-box">
                    <span>🏨 Total Hotel Cost</span>
                    <strong>₹${totalHotelCost.toLocaleString("en-IN")}</strong>
                </div>
                <div class="ai-final-box">
                    <span>🛣️ Travelling &amp; Route Cost</span>
                    <strong>₹${totalRouteCost.toLocaleString("en-IN")}</strong>
                </div>
                <div class="ai-final-box">
                    <span>🍽️ Food &amp; Entry Tickets</span>
                    <strong>₹${totalFoodActCost.toLocaleString("en-IN")}</strong>
                </div>
                <div class="ai-final-box highlight">
                    <span>💎 Final Grand Total</span>
                    <strong>₹${grandTotal.toLocaleString("en-IN")}</strong>
                </div>
            </div>

            <div class="ai-final-table">
                ${daySummaries.map(s => `
                    <div class="ai-final-row">
                        <span><strong>Day ${s.day}:</strong> ${escapeHTML(s.route)}</span>
                        <span>🏨 ${escapeHTML(s.hotelName)} (₹${s.hotelCost.toLocaleString("en-IN")}) • 🛣️ ₹${s.routeCost.toLocaleString("en-IN")}</span>
                        <strong>₹${s.dayTotal.toLocaleString("en-IN")}</strong>
                    </div>
                `).join("")}
            </div>

            ${plan.isFinalized ? `
            <div class="ai-final-download-box no-print">
                <div class="ai-final-download-text">
                    <strong>🎉 Your Final Trip Plan is Ready!</strong>
                    <span>Download your complete trip chart with selected per-day hotels &amp; route costs.</span>
                </div>
                <div class="ai-download-actions">
                    <button type="button" class="btn-gold ai-action-btn" onclick="downloadAIChartPNG()">
                        <span>⬇ Download Final Trip (Image)</span>
                    </button>
                    <button type="button" class="btn-outline ai-action-btn" onclick="downloadFinalTripPDF()">
                        <span>🖨️ Download Final Trip (PDF)</span>
                    </button>
                </div>
            </div>
            ` : `
            <div class="ai-final-pending-hint no-print">
                👆 Choose your per-day hotels above and click <strong>"✦ Submit &amp; Finalize Budget Trip"</strong> to unlock your Final Trip PDF &amp; Image Download.
            </div>
            `}
        `;
    }

    // Update WhatsApp Share Link with final chosen hotels & route cost
    const waEl = document.getElementById("aiWaShareLink");
    if (waEl) {
        const hotelLines = daySummaries.map(s => `Day ${s.day}: ${s.hotelName} (₹${s.hotelCost}) | Route: ₹${s.routeCost}`).join("\n");
        const waText = encodeURIComponent(
            `✦ TravelBharat Final AI Trip Plan ✦\n` +
            `Traveler: ${plan.travelerName}\n` +
            `Destination: ${plan.stateLabel} (${plan.days} Days)\n` +
            `Target Budget: ₹${plan.budget.toLocaleString("en-IN")}\n` +
            `Final Grand Total: ₹${grandTotal.toLocaleString("en-IN")} (Hotels: ₹${totalHotelCost.toLocaleString("en-IN")} | Route: ₹${totalRouteCost.toLocaleString("en-IN")})\n\n` +
            `${hotelLines}\n\nPlease help me book this complete trip!`
        );
        waEl.href = `https://wa.me/917489771078?text=${waText}`;
    }
}

function focusMapLocation(query) {
    const frame = document.getElementById("aiMapFrame");
    const label = document.getElementById("aiMapLabel");
    const ext = document.getElementById("aiMapExternalLink");
    if (frame) {
        frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
        frame.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    if (label) label.innerText = `📍 Showing: ${query}`;
    if (ext) ext.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function selectPreferredHotel(idx, hotelName) {
    selectedHotelName = hotelName;
    document.querySelectorAll(".ai-hotel-card").forEach(c => c.classList.remove("selected"));
    document.querySelectorAll(".ai-hotel-select-btn").forEach(b => {
        b.innerText = "Select Hotel";
        b.classList.remove("selected");
    });

    const card = document.getElementById(`aiHotelCard-${idx}`);
    const btn = document.getElementById(`aiHotelBtn-${idx}`);
    if (card) card.classList.add("selected");
    if (btn) {
        btn.innerText = "✓ Selected";
        btn.classList.add("selected");
    }

    if (currentAIPlan && currentAIPlan.suggestedHotels && currentAIPlan.suggestedHotels[idx]) {
        const h = currentAIPlan.suggestedHotels[idx];
        focusMapLocation(h.mapQuery || `${h.name}, ${h.city}`);
    }
}

// Guaranteed Clean White-Paper PDF Export via Isolated Print Document
function downloadFinalTripPDF() {
    if (!currentAIPlan) return;
    const plan = currentAIPlan;
    const b = plan.budgetBreakdown || {};
    const ft = plan.finalTotals || {
        totalHotelCost: b.stay || 0,
        totalRouteCost: b.transport || 0,
        totalFoodActCost: (b.food || 0) + (b.activities || 0),
        grandTotal: plan.budget,
        diff: 0
    };

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHTML(plan.travelerName)} - TravelBharat Final Trip Plan</title>
<style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #ffffff; padding: 24px; line-height: 1.5; }
    .header { border-bottom: 3px solid #b88636; padding-bottom: 14px; margin-bottom: 18px; }
    .brand { font-size: 12px; font-weight: 700; letter-spacing: 2px; color: #9e7534; text-transform: uppercase; }
    h1 { font-size: 24px; color: #0f172a; margin: 4px 0 6px; }
    .summary { font-size: 13px; color: #334155; }
    .pill-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin: 16px 0; }
    .pill { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
    .pill small { display: block; font-size: 10px; text-transform: uppercase; color: #64748b; }
    .pill strong { font-size: 13px; color: #0f172a; }
    h2 { font-size: 16px; color: #0f172a; border-left: 4px solid #b88636; padding-left: 10px; margin: 20px 0 10px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
    .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; background: #f8fafc; }
    .box small { display: block; font-size: 11px; color: #475569; }
    .box strong { font-size: 15px; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 700; color: #0f172a; }
    .places-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .place-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; break-inside: avoid; }
    .place-box h3 { font-size: 14px; margin-bottom: 4px; }
    .place-box p { font-size: 12px; color: #334155; }
    .ess-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .ess-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; break-inside: avoid; }
    .ess-box h3 { font-size: 13px; margin-bottom: 6px; color: #9e7534; }
    .ess-box li { font-size: 11px; margin-left: 16px; margin-bottom: 3px; color: #334155; }
    .note { background: #ecfdf5; border: 1px solid #10b981; color: #065f46; padding: 8px 12px; border-radius: 6px; font-size: 12px; margin-bottom: 12px; }
    @media print { body { padding: 0; } }
</style>
</head>
<body>
    <div class="header">
        <div class="brand">TravelBharat Elite • AI Budget Journey Dossier</div>
        <h1>${escapeHTML(plan.travelerName)}'s ${escapeHTML(plan.targetPlace || plan.stateLabel)} Expedition</h1>
        <p class="summary">${escapeHTML(plan.summary)}</p>
    </div>

    <div class="pill-row">
        <div class="pill"><small>Traveler</small><strong>${escapeHTML(plan.travelerName)}</strong></div>
        <div class="pill"><small>Category</small><strong>${escapeHTML(plan.categoryLabel)}</strong></div>
        <div class="pill"><small>Duration</small><strong>${plan.days} Days</strong></div>
        <div class="pill"><small>Target Budget</small><strong>₹${plan.budget.toLocaleString("en-IN")}</strong></div>
        <div class="pill"><small>AI Tier</small><strong>${escapeHTML(plan.tierName)}</strong></div>
    </div>

    <h2>Final Confirmed Cost &amp; Stay Summary</h2>
    ${plan.optimizationNote ? `<div class="note">✓ ${escapeHTML(plan.optimizationNote)}</div>` : ""}
    <div class="grid-4">
        <div class="box"><small>Total Hotel Cost</small><strong>₹${ft.totalHotelCost.toLocaleString("en-IN")}</strong></div>
        <div class="box"><small>Travelling &amp; Route Cost</small><strong>₹${ft.totalRouteCost.toLocaleString("en-IN")}</strong></div>
        <div class="box"><small>Food &amp; Entry Tickets</small><strong>₹${ft.totalFoodActCost.toLocaleString("en-IN")}</strong></div>
        <div class="box"><small>Final Grand Total</small><strong>₹${ft.grandTotal.toLocaleString("en-IN")}</strong></div>
    </div>

    <h2>Best Suggested Places</h2>
    <div class="places-grid">
        ${(plan.suggestedPlaces || []).map(p => `
            <div class="place-box">
                <h3>${escapeHTML(p.title)} (${escapeHTML(p.city ? p.city + ", " : "")}${escapeHTML(p.state)})</h3>
                <p>${escapeHTML(p.reason)}</p>
                <p style="margin-top:4px;"><strong>Est. Cost:</strong> ₹${(p.estimatedCost || 0).toLocaleString("en-IN")} • ★ ${(p.rating || 4.9).toFixed(2)}</p>
            </div>
        `).join("")}
    </div>

    <h2>Day-by-Day Itinerary, Route Cost &amp; Selected Hotels</h2>
    <table>
        <thead>
            <tr>
                <th style="width:60px;">Day</th>
                <th>Route &amp; Schedule</th>
                <th style="width:170px;">Selected Hotel</th>
                <th style="width:95px;">Route Cost</th>
                <th style="width:95px;">Day Total</th>
            </tr>
        </thead>
        <tbody>
            ${(plan.itinerary || []).map((day, idx) => {
                const chosenIdx = selectedDayHotels[idx] !== undefined ? selectedDayHotels[idx] : -1;
                const opt = chosenIdx >= 0 && day.hotelOptions ? day.hotelOptions[chosenIdx] : null;
                const hCost = opt ? (opt.pricePerNight || 0) : 0;
                const rCost = day.travelCost || 0;
                const fCost = day.foodAndActivityCost || 0;
                const dTotal = hCost + rCost + fCost;
                return `
                <tr>
                    <td><strong>Day ${day.day}</strong></td>
                    <td>
                        <strong>${escapeHTML(day.title)}</strong><br>
                        <small><em>Route:</em> ${escapeHTML(day.route || "")} (${escapeHTML(day.transitMode || "")})</small><br>
                        • Morning: ${escapeHTML(day.morning)}<br>
                        • Afternoon: ${escapeHTML(day.afternoon)}<br>
                        • Evening: ${escapeHTML(day.evening)}
                    </td>
                    <td>${opt ? `${escapeHTML(opt.name)}<br><strong>₹${hCost.toLocaleString("en-IN")}/night</strong>` : "Own Stay (₹0)"}</td>
                    <td>₹${rCost.toLocaleString("en-IN")}</td>
                    <td><strong>₹${dTotal.toLocaleString("en-IN")}</strong></td>
                </tr>`;
            }).join("")}
        </tbody>
    </table>

    <h2>Necessary Things to Keep With Yourself</h2>
    <div class="ess-grid">
        ${(plan.essentials || []).map(g => `
            <div class="ess-box">
                <h3>${escapeHTML(g.category)}</h3>
                <ul>${(g.items || []).map(it => `<li>${escapeHTML(it)}</li>`).join("")}</ul>
            </div>
        `).join("")}
    </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 1500);
    }, 250);
}

// High-Resolution PNG Journey Chart Generator (100% Client-Side Canvas)
function downloadAIChartPNG() {
    if (!currentAIPlan) return;
    const plan = currentAIPlan;

    const canvas = document.createElement("canvas");
    const width = 1200;
    const rowHeight = 42;
    const itineraryRows = Math.min(plan.itinerary.length, 14);
    const height = 820 + itineraryRows * rowHeight;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, width, height);

    // Gold border frame
    ctx.strokeStyle = "#e5b869";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // Header
    ctx.fillStyle = "#f5d089";
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText("TRAVELBHARAT ELITE • AI JOURNEY CHART", 50, 75);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`${plan.travelerName}'s ${plan.stateLabel} Expedition`, 50, 118);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px sans-serif";
    ctx.fillText(
        `Category: ${plan.categoryLabel}   |   Duration: ${plan.days} Days   |   Budget: INR ${plan.budget.toLocaleString("en-IN")} (${plan.tierName})`,
        50,
        150
    );

    // Budget Breakdown Section
    ctx.fillStyle = "#f5d089";
    ctx.font = "bold 18px sans-serif";
    const ft = plan.finalTotals;
    ctx.fillText(ft ? "FINALIZED BUDGET & HOTEL / ROUTE BREAKDOWN" : "BUDGET ALLOCATION CHART", 50, 200);

    const b = plan.budgetBreakdown;
    const items = ft ? [
        { label: "Hotels", val: ft.totalHotelCost, color: "#e5b869" },
        { label: "Route/Transit", val: ft.totalRouteCost, color: "#38bdf8" },
        { label: "Food & Entry", val: ft.totalFoodActCost, color: "#10b981" },
        { label: "Grand Total", val: ft.grandTotal, color: "#818cf8" },
        { label: "Savings", val: Math.max(0, ft.diff), color: "#f43f5e" }
    ] : [
        { label: "Stay", val: b.stay, color: "#e5b869" },
        { label: "Transport", val: b.transport, color: "#38bdf8" },
        { label: "Food", val: b.food, color: "#10b981" },
        { label: "Activities", val: b.activities, color: "#818cf8" },
        { label: "Buffer", val: b.buffer, color: "#f43f5e" }
    ];

    let barX = 50;
    const barW = width - 100;
    items.forEach(it => {
        const w = Math.max(8, Math.round((it.val / plan.budget) * barW));
        ctx.fillStyle = it.color;
        ctx.fillRect(barX, 218, w, 24);
        barX += w;
    });

    let legendX = 50;
    ctx.font = "15px sans-serif";
    items.forEach(it => {
        ctx.fillStyle = it.color;
        ctx.fillRect(legendX, 258, 14, 14);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(`${it.label}: ₹${it.val.toLocaleString("en-IN")}`, legendX + 20, 270);
        legendX += 215;
    });

    // Suggested Places
    ctx.fillStyle = "#f5d089";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("BEST SUGGESTED PLACES", 50, 320);

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px sans-serif";
    const placesLine = plan.suggestedPlaces.map(p => `• ${p.title} (${p.state})`).join("   ");
    wrapCanvasText(ctx, placesLine, 50, 350, width - 100, 24);

    // Day-by-Day Chart Table
    let y = 415;
    ctx.fillStyle = "#f5d089";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("PREPARED DAY-BY-DAY ITINERARY", 50, y);
    y += 25;

    plan.itinerary.slice(0, itineraryRows).forEach((day, i) => {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)";
        ctx.fillRect(50, y, width - 100, 36);

        ctx.fillStyle = "#f5d089";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText(`DAY ${day.day}`, 65, y + 23);

        ctx.fillStyle = "#ffffff";
        ctx.font = "14px sans-serif";
        const line = `${day.title} — ${day.morning}`.slice(0, 95);
        ctx.fillText(line, 135, y + 23);

        ctx.fillStyle = "#10b981";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText(`₹${(day.dailyCost || plan.dailyBudget).toLocaleString("en-IN")}`, width - 140, y + 23);

        y += rowHeight;
    });

    // Essentials Checklist
    y += 25;
    ctx.fillStyle = "#f5d089";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("NECESSARY THINGS TO KEEP WITH YOURSELF", 50, y);
    y += 28;

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    const flatEssentials = plan.essentials.flatMap(g => g.items).slice(0, 10);
    flatEssentials.forEach((item, idx) => {
        const colX = idx % 2 === 0 ? 50 : 610;
        const rowY = y + Math.floor(idx / 2) * 28;
        ctx.fillText(`☑ ${item.slice(0, 58)}`, colX, rowY);
    });

    // Footer
    ctx.fillStyle = "#64748b";
    ctx.font = "13px sans-serif";
    ctx.fillText("Generated by TravelBharat Elite AI Concierge • www.travelbharat.in", 50, height - 40);

    const link = document.createElement("a");
    const safeName = (plan.travelerName || "Traveler").replace(/[^a-zA-Z0-9_-]/g, "_");
    link.download = `TravelBharat_${safeName}_Journey_Chart.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) {
            ctx.fillText(line, x, y);
            line = words[n] + " ";
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, y);
}

function escapeHTML(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

