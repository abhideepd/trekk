package com.trekk.seed;

import com.trekk.model.*;
import com.trekk.repo.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final OperatorRepository operatorRepo;
    private final TrekRepository trekRepo;
    private final TrekBatchRepository batchRepo;
    private final BookingRepository bookingRepo;
    private final TrailReportRepository reportRepo;
    private final GpxRouteRepository gpxRepo;
    private final GearReviewRepository gearRepo;
    private final HikerProfileRepository hikerRepo;
    private final ChecklistItemRepository checklistRepo;

    public DataSeeder(OperatorRepository operatorRepo,
                      TrekRepository trekRepo,
                      TrekBatchRepository batchRepo,
                      BookingRepository bookingRepo,
                      TrailReportRepository reportRepo,
                      GpxRouteRepository gpxRepo,
                      GearReviewRepository gearRepo,
                      HikerProfileRepository hikerRepo,
                      ChecklistItemRepository checklistRepo) {
        this.operatorRepo = operatorRepo;
        this.trekRepo = trekRepo;
        this.batchRepo = batchRepo;
        this.bookingRepo = bookingRepo;
        this.reportRepo = reportRepo;
        this.gpxRepo = gpxRepo;
        this.gearRepo = gearRepo;
        this.hikerRepo = hikerRepo;
        this.checklistRepo = checklistRepo;
    }

    @Override
    public void run(String... args) {
        if (operatorRepo.count() > 0) {
            return;
        }

        // 1. Seed Hiker Profile
        HikerProfile hiker = new HikerProfile();
        hiker.setHandle("arjun_ridges");
        hiker.setDisplayName("Arjun Nair");
        hiker.setHomeBase("Pune / Sahyadri Corridor");
        hiker.setEmail("arjun@trekk.club");
        hiker.setBloodGroup("O+");
        hiker.setEmergencyContact("+91 98201 44210 (Meera Nair)");
        hiker.setMaxVerifiedAltitudeM(3850);
        hiker.setTotalDistanceKm(184.5);
        hiker.setTotalElevationGainM(12480);
        hiker.setVerifiedSummitsCount(6);
        hiker.setBio("Monsoon ridge runner from the Western Ghats building up toward 5,000m+ alpine passes.");
        hiker = hikerRepo.save(hiker);

        // 2. Seed Operators (Indie Certified Guides + Vetted Alpine Collectives)
        Operator sahyadri = saveOperator(
                "sahyadri-kulkarni", "Kedar Kulkarni · Sahyadri Indie", "WESTERN_GHATS", true,
                "NIM BMC + Wilderness First Aid", "1:6", 96, 95, 97, 98, 7, true, true, 142,
                "Independent Sahyadri mountain leader specializing in ridge traverses, monsoon safety, and zero-trace forest camps."
        );
        Operator garhwal = saveOperator(
                "garhwal-ridge", "Garhwal Ridge Collective", "UTTARAKHAND", false,
                "IMF Accredited · WFR Level 2", "1:5", 94, 96, 94, 95, 9, true, true, 318,
                "High-altitude Uttarakhand collective running small-batch winter and autumn crossings with pulse-ox checks twice daily."
        );
        Operator spitiIndie = saveOperator(
                "tenzin-spiti", "Tenzin Dorje · Spiti Mountain Craft", "HIMACHAL", true,
                "ABVIMAS AMC + Avalanche Rescue", "1:4", 98, 97, 99, 97, 11, true, true, 189,
                "Born in Kaza. Runs strict acclimatization itineraries across Himachal passes with satellite communicator backup."
        );
        Operator khumbu = saveOperator(
                "khumbu-alliance", "Khumbu Sherpa Guiding Co-op", "INTERNATIONAL", true,
                "IFMGA / NMGA Certified Guides", "1:3", 99, 99, 98, 99, 14, true, true, 520,
                "Guide-owned cooperative putting 85% of expedition fees directly to local Sherpa leaders, porters, and helicopter rescue insurance."
        );
        Operator andes = saveOperator(
                "cordillera-verde", "Cordillera Verde Expeditions", "INTERNATIONAL", false,
                "AGMP Licensed + WFA", "1:6", 92, 91, 93, 94, 8, true, true, 244,
                "Permit-bundled Andean operator committed to porter weight caps, fair wages, and transparent SERNANP refund policies."
        );
        Operator kibo = saveOperator(
                "kibo-trust", "Kibo Ascent Cooperative", "INTERNATIONAL", true,
                "KINAPA Master Guide · WFR", "1:2", 95, 96, 95, 96, 10, true, true, 290,
                "Slow-acclimatization Lemosho & Machame specialists with Gamow bag kits and verified KPAP ethical porter certification."
        );
        Operator chamonix = saveOperator(
                "alpine-arc", "Alpine Arc Guides", "INTERNATIONAL", false,
                "UIAGM / IFMGA Chamonix", "1:6", 97, 98, 97, 98, 12, true, true, 410,
                "Cross-border Mont Blanc circuit logistics, refuge reservations, luggage transfers, and real-time snow-pass alerts."
        );

        // 3. Seed Treks across India + Global Iconic Corridors
        Trek harishchandra = saveTrek(
                "harishchandragad-konkankada", "Harishchandragad · Konkan Kada Ridge",
                "Monsoon cloud-fall amphitheatre & classic Sahyadri endurance loop",
                "WESTERN_GHATS", "Maharashtra, India", 1424, 0, 2, 16.5, 1180, "MODERATE",
                2450, 350, "Maharashtra Forest Dept (Kalsubai Wildlife)",
                "Auto-filed entry & camping eco-fee via Trekk Permit Bundler. QR pass delivered 24h before trailhead.",
                "Oct – Feb · Monsoon Jul – Sep", "100% weather/injury refund up to 6h before trailhead",
                "ghats", "780,910,1040,1220,1360,1424,1390,1150,820",
                "Konkan Kada cliff overhang|Kedareshwar cave shrine|Nali chi vaat scree scramble option|Verified spring water camp",
                "Western Ghats|Weekend|Indie Guide|Ridge",
                "A quintessential Sahyadri traverse combining basalt cliffs, misty valleys, and verified campsite stewardship. Built with local Pachnai village homestays and strict group caps.",
                true, 4.9, 648, "VHF Ch-4 + Sahyadri Rescue Desk", sahyadri
        );

        Trek kudremukh = saveTrek(
                "kudremukh-shola-crest", "Kudremukh Shola Crest",
                "Rolling emerald shola grasslands inside a strict eco-quota sanctuary",
                "WESTERN_GHATS", "Chikkamagaluru, Karnataka", 1894, 0, 2, 20.0, 1240, "MODERATE",
                3900, 1050, "Karnataka Forest Dept (Aranya Vihaara)",
                "Daily cap of 300 hikers. Trekk queues your slot automatically and triggers instant refund if quota closes.",
                "Oct – Feb", "100% refund if sanctuary closes for rainfall/fire",
                "ghats", "920,1090,1260,1480,1710,1894,1620,1290,940",
                "Protected shola forest trail|Zero single-use plastic checkpoint|Sunrise crest over Somavati valley|Local homestay meals included",
                "Western Ghats|Permit Bundled|Grassland|Eco Cap",
                "Skip refreshing broken forest-department websites at midnight. Our Permit Bundler locks your Aranya Vihaara slot alongside vetted local guides and homestay logistics.",
                false, 4.8, 412, "Mullodi Checkpost Direct + SOS Relay", sahyadri
        );

        Trek kedarkantha = saveTrek(
                "kedarkantha-winter-summit", "Kedarkantha Winter Summit",
                "360° Garhwal skyline through snow-laden pine meadows",
                "UTTARAKHAND", "Uttarkashi, Uttarakhand", 3810, 0, 5, 22.0, 1650, "MODERATE",
                9800, 1200, "Govind Pashu Vihar National Park",
                "Forest entry, camping fees & Uttarakhand Tourism ID verification bundled into one digital packet.",
                "Dec – Apr", "Full weather reschedule or 100% escrow refund on injury",
                "garhwal", "1950,2400,2780,3120,3420,3810,3150,2450,1960",
                "Juda Ka Talab frozen alpine lake|Pre-dawn summit ridge climb|Views of Swargarohini & Bandarpoonch|Daily pulse-ox & AMS log",
                "Uttarakhand|Snow|Beginner Summit|Escrow Verified",
                "The gateway Himalayan winter summit—done right. Strict 1:5 guide ratios, audited microspikes, hot-meal logistics, and verified trailhead weather holdbacks.",
                true, 4.9, 1204, "Sankri Base Ops + Sat-Link", garhwal
        );

        Trek roopkund = saveTrek(
                "roopkund-ali-bugyal", "Ali Bugyal & Roopkund High Ridge",
                "Expansive alpine meadows rising to glacial moraine drama",
                "UTTARAKHAND", "Chamoli, Uttarakhand", 4800, 3500, 7, 53.0, 2940, "CHALLENGING",
                16500, 1600, "Uttarakhand Forest Dept (Chamoli Division)",
                "Requires medical fitness certificate + high-altitude permit clearance. Verified inside your Trekk profile.",
                "May – Jun · Sep – Oct", "100% escrow refund if altitude closure issued",
                "garhwal", "2350,2890,3350,3620,3980,4450,4800,4100,2560",
                "High-altitude bugyal grasslands|Bedni Kund reflections|Trishul & Nanda Ghunti massif|Certified WFR evacuation team",
                "Uttarakhand|High Altitude|3500m+ Unlock|Meadows",
                "Unlocked once your verified logbook crosses 3,500m. Small-batch alpine discipline with full evacuation coverage and zero corner-cutting on oxygen reserves.",
                false, 4.7, 329, "Lohajung Sat-Relay + SDRF Line", garhwal
        );

        Trek hampta = saveTrek(
                "hampta-pass-spiti", "Hampta Pass & Chandratal Crossing",
                "From lush Kullu pines straight into stark Spiti rain-shadow desert",
                "HIMACHAL", "Manali → Spiti, Himachal", 4270, 0, 5, 34.0, 2210, "MODERATE",
                11400, 900, "Himachal Forest Dept & NGT Rohtang Permit",
                "Includes green tax, river-crossing safety brief, and Spiti transit permits automatically.",
                "Jun – Sep", "100% weather/landslide escrow refund or credit",
                "himachal", "2100,2750,3200,3680,4270,3910,3620,3400,3300",
                "Dramatic two-world valley crossover|Chandratal high-altitude lake camp|Guided glacial stream crossing|Independent Kaza crew",
                "Himachal|Indie Guide|Crossover|Alpine",
                "Led by Tenzin Dorje's independent Spiti team. No overcrowded mega-batches—capped at 12 hikers with real-time river-flow and pass-snow telemetry.",
                true, 4.9, 876, "Chatru Ops VHF + Manali Base", spitiIndie
        );

        Trek pinParvati = saveTrek(
                "pin-parvati-expedition", "Pin Parvati Glacier Pass",
                "Technical trans-Himalayan traverse linking Parvati & Pin valleys",
                "HIMACHAL", "Kullu → Spiti, Himachal", 5319, 4500, 10, 88.0, 4650, "EXPEDITION",
                36500, 2400, "IMF & Himachal Wildlife Permit",
                "Full expedition roster, insurance proof, and prior 4,500m+ verified summit badge required to unlock booking.",
                "Jul – Sep", "Pro-rated escrow release after safe roadhead check-in",
                "himachal", "2350,3050,3620,4180,4680,5319,4620,4010,3450",
                "Active glacier rope-up section|Mantalai sacred high lake|Zero road escape for 7 days|Garmin inReach live tracking",
                "Himachal|5000m+ Unlocked|Glacier|Expedition",
                "The benchmark Indian expedition route. Reserved for hikers who have unlocked the 4,500m+ tier through verified completions on Trekk.",
                false, 4.9, 94, "Garmin inReach Dual + IMF Rescue", spitiIndie
        );

        Trek ebc = saveTrek(
                "everest-base-camp-classic", "Everest Base Camp · Khumbu Line",
                "Guide-owned Sherpa co-op trek with transparent flights & rescue escrow",
                "INTERNATIONAL", "Solukhumbu, Nepal", 5364, 3500, 12, 130.0, 5200, "CHALLENGING",
                118000, 5200, "Sagarmatha NP + Khumbu Rural Municipality",
                "TIMS replacement card, national park permit & Lukla flight weather-buffer rebooking handled end-to-end.",
                "Mar – May · Sep – Nov", "Full Lukla weather-buffer guarantee & escrow protection",
                "everest", "2860,3440,3860,4410,4940,5364,5545,4250,2860",
                "Kala Patthar sunrise over Everest|Two mandatory acclimatization days|Direct Sherpa co-op revenue split|Helicopter rescue pre-verified",
                "International|Nepal|5000m+|Indie Co-op",
                "International trekking shouldn't mean opaque PDF invoices and cash envelopes in Thamel. Book straight with the IFMGA-certified Khumbu Sherpa Cooperative under full Trekk escrow.",
                true, 5.0, 534, "Kathmandu Air-Rescue Desk + Sat-Phone", khumbu
        );

        Trek inca = saveTrek(
                "classic-inca-trail", "Classic Inca Trail to Machu Picchu",
                "Permit-locked stone staircase trek over Dead Woman's Pass",
                "INTERNATIONAL", "Cusco, Peru", 4215, 0, 4, 42.0, 2150, "MODERATE",
                68500, 9800, "SERNANP / Ministry of Culture Peru",
                "Live slot tracking for the 500/day permit cap. Auto-files passport details and guarantees instant refund if permit fails.",
                "Apr – Oct", "100% refund guarantee if SERNANP quota rejects",
                "andes", "2600,3100,3600,4215,3650,3950,3380,2720,2430",
                "Sun Gate dawn entry|Verified 20kg porter cap|Archaeological cloud-forest ruins|One-click passport permit queue",
                "International|Peru|Permit Bundled|Heritage",
                "The Inca Trail sells out six months ahead across confusing government agencies. Trekk handles passport validation, permit reservation, and ethical porter guarantees in one flow.",
                false, 4.9, 287, "Cusco Base + VHF Radio Net", andes
        );

        Trek kili = saveTrek(
                "kilimanjaro-lemosho-8d", "Kilimanjaro · Lemosho 8-Day",
                "High-success volcanic ascent built around slow acclimatization",
                "INTERNATIONAL", "Moshi, Tanzania", 5895, 4500, 8, 70.0, 4120, "EXPEDITION",
                195000, 42000, "KINAPA Tanzania National Parks",
                "All park conservation, crater camping, and rescue fees itemized cleanly with zero hidden park-gate surcharges.",
                "Jan – Mar · Jun – Oct", "Escrow held until safe Mweka Gate sign-out",
                "kili", "2100,2750,3500,3900,4630,4673,5895,3100,1640",
                "94% summit success rate on 8-day profile|KPAP ethical porter certified|Hyperbaric Gamow bag carried|Daily medical checklist",
                "International|Tanzania|5000m+|Summit",
                "Climb Africa's roof with transparent park-fee breakdowns, ethical porter wages, and verified Kinapa master guides—unlocked once your Trekk altitude progression reaches 4,500m+.",
                false, 4.9, 198, "KINAPA SAR + Moshi Base", kibo
        );

        Trek tmb = saveTrek(
                "tour-du-mont-blanc", "Tour du Mont Blanc · Alpine Circuit",
                "Three-country refuge loop across France, Italy & Switzerland",
                "INTERNATIONAL", "Chamonix, FR / IT / CH", 2665, 0, 10, 170.0, 9600, "CHALLENGING",
                142000, 3800, "Multi-Refuge Alpine Consortium",
                "Synchronized bookings across 9 mountain refuges with automatic dietary notes and baggage transfer tags.",
                "Jun – Sep", "100% weather pass-closure detour coverage",
                "alps", "1035,1800,2537,1680,2516,1620,2537,2090,1035",
                "Refuge beds pre-confirmed|Cross-border snow-pass alerts|UIAGM certified mountain guides|Offline GPX multi-variant pack",
                "International|Europe|Multi-Country|Refuge",
                "Stop juggling 14 French and Italian refuge websites with different payment rails. One itinerary, one escrow guarantee, and live col condition reports.",
                false, 4.8, 361, "PGHM Chamonix 112 + Guide Beacon", chamonix
        );

        // 4. Seed Batches
        LocalDate today = LocalDate.now();
        TrekBatch b1 = saveBatch(harishchandra, today.plusDays(6), today.plusDays(8), 12, 8, 2450, "Kedar Kulkarni", "CLEAR", "Clear ridgeline forecast; light post-sunset breeze.");
        TrekBatch b2 = saveBatch(harishchandra, today.plusDays(13), today.plusDays(15), 12, 10, 2450, "Rohan Deshmukh", "CAUTION", "High mist forecast Saturday morning; windshell mandatory.");
        saveBatch(kudremukh, today.plusDays(9), today.plusDays(11), 10, 7, 3900, "Kedar Kulkarni", "CLEAR", "Dry shola grass; leech socks still recommended near streams.");
        TrekBatch b3 = saveBatch(kedarkantha, today.plusDays(11), today.plusDays(16), 12, 9, 9800, "Vikram Rawat", "CLEAR", "Fresh 14cm powder above Juda Ka Talab; microspikes issued.");
        saveBatch(kedarkantha, today.plusDays(22), today.plusDays(27), 12, 5, 9800, "Anjali Negi", "CAUTION", "Night lows hitting -7°C at base camp; -10°C bags verified.");
        saveBatch(roopkund, today.plusDays(35), today.plusDays(42), 10, 4, 16500, "Vikram Rawat", "CLEAR", "Meadow window open; medical cert upload required 10d prior.");
        saveBatch(hampta, today.plusDays(18), today.plusDays(23), 12, 10, 11400, "Tenzin Dorje", "ADVISORY", "Minor snowmelt surge at Shea Goru crossing; early 06:00 start enforced.");
        saveBatch(pinParvati, today.plusDays(48), today.plusDays(58), 8, 3, 36500, "Tenzin Dorje", "CLEAR", "Glacier team confirmed; crampon check mandatory in Manali.");
        saveBatch(ebc, today.plusDays(28), today.plusDays(40), 10, 6, 118000, "Pasang Sherpa", "CLEAR", "Namche clear; morning Lukla flight window optimal.");
        saveBatch(inca, today.plusDays(62), today.plusDays(66), 12, 11, 68500, "Mateo Quispe", "CLEAR", "Only 1 permit slot remaining in SERNANP batch.");
        saveBatch(kili, today.plusDays(50), today.plusDays(58), 8, 5, 195000, "Joseph Mollel", "CLEAR", "Crater rim dry; full 8-day acclimatization schedule active.");
        saveBatch(tmb, today.plusDays(44), today.plusDays(54), 10, 7, 142000, "Claire Moreau", "CLEAR", "All 9 refuges locked; Col des Fours pass snow-free.");

        // 5. Seed Existing Active & Completed Bookings for the Hiker
        Booking activeBooking = new Booking();
        activeBooking.setReferenceCode("TRK-2026-4812");
        activeBooking.setHikerId(hiker.getId());
        activeBooking.setHikerName(hiker.getDisplayName());
        activeBooking.setHikerEmail(hiker.getEmail());
        activeBooking.setTrekId(kedarkantha.getId());
        activeBooking.setTrekSlug(kedarkantha.getSlug());
        activeBooking.setTrekTitle(kedarkantha.getTitle());
        activeBooking.setTrekCorridor(kedarkantha.getCorridor());
        activeBooking.setTrekAltitudeM(kedarkantha.getMaxAltitudeM());
        activeBooking.setTrekDistanceKm(kedarkantha.getDistanceKm());
        activeBooking.setTrekElevationGainM(kedarkantha.getElevationGainM());
        activeBooking.setBatchId(b3.getId());
        activeBooking.setStartDate(b3.getStartDate());
        activeBooking.setEndDate(b3.getEndDate());
        activeBooking.setTravelers(1);
        activeBooking.setBaseAmountInr(9800);
        activeBooking.setPermitFeeInr(1200);
        activeBooking.setTotalAmountInr(11000);
        activeBooking.setEscrowStatus("HELD_IN_ESCROW");
        activeBooking.setBookingStatus("CONFIRMED");
        activeBooking.setWaiverSigned(true);
        activeBooking.setWaiverTimestamp(Instant.now().minus(2, ChronoUnit.DAYS).toString());
        activeBooking.setPermitBundleStatus("APPROVED");
        activeBooking.setEmergencyContact(hiker.getEmergencyContact());
        activeBooking.setRefundAmountInr(0);
        activeBooking.setCreatedAt(Instant.now().minus(2, ChronoUnit.DAYS));
        bookingRepo.save(activeBooking);

        Booking pastBooking = new Booking();
        pastBooking.setReferenceCode("TRK-2026-1094");
        pastBooking.setHikerId(hiker.getId());
        pastBooking.setHikerName(hiker.getDisplayName());
        pastBooking.setHikerEmail(hiker.getEmail());
        pastBooking.setTrekId(harishchandra.getId());
        pastBooking.setTrekSlug(harishchandra.getSlug());
        pastBooking.setTrekTitle(harishchandra.getTitle());
        pastBooking.setTrekCorridor(harishchandra.getCorridor());
        pastBooking.setTrekAltitudeM(harishchandra.getMaxAltitudeM());
        pastBooking.setTrekDistanceKm(harishchandra.getDistanceKm());
        pastBooking.setTrekElevationGainM(harishchandra.getElevationGainM());
        pastBooking.setBatchId(b1.getId());
        pastBooking.setStartDate(today.minusDays(42));
        pastBooking.setEndDate(today.minusDays(40));
        pastBooking.setTravelers(2);
        pastBooking.setBaseAmountInr(4900);
        pastBooking.setPermitFeeInr(700);
        pastBooking.setTotalAmountInr(5600);
        pastBooking.setEscrowStatus("RELEASED_TO_OPERATOR");
        pastBooking.setBookingStatus("COMPLETED");
        pastBooking.setWaiverSigned(true);
        pastBooking.setWaiverTimestamp(Instant.now().minus(45, ChronoUnit.DAYS).toString());
        pastBooking.setPermitBundleStatus("APPROVED");
        pastBooking.setEmergencyContact(hiker.getEmergencyContact());
        pastBooking.setRefundAmountInr(0);
        pastBooking.setCreatedAt(Instant.now().minus(46, ChronoUnit.DAYS));
        bookingRepo.save(pastBooking);

        // 6. Seed Live Trail Condition Reports (Steam Community style)
        saveReport(harishchandra, "Priya Menon", true, "WATER_SOURCE", "CAUTION", "km 5.4",
                "Lower cistern near Pachnai fork is running dry; fill minimum 2L before leaving base. Upper cave spring is clean and flowing.", 29, 3);
        saveReport(kedarkantha, "Samarth Rao", true, "SNOW_LINE", "INFO", "km 4.1",
                "Hard-packed snow starts just past Juda Ka Talab camp. Microspikes definitely saved knees on the morning descent.", 44, 6);
        saveReport(hampta, "Devika Joshi", true, "TRAIL_DAMAGE", "CRITICAL", "km 18.2",
                "Temporary wooden plank bridge washed out 400m before Shea Goru camp; crossing knee-deep before 09:00 AM, faster later.", 61, 11);
        saveReport(ebc, "Nikhil Verma", true, "WEATHER", "INFO", "km 31.0",
                "Crisp visibility from Tengboche to Ama Dablam. Evening gusts picked up past Dingboche; bring buff and windshell.", 19, 15);
        saveReport(kudremukh, "Sneha Iyer", true, "PERMIT_CHECK", "ALL_CLEAR", "km 0.0",
                "Mullodi checkpoint scanning Trekk QR packets smoothly under 2 minutes. Zero paper printouts needed anymore.", 37, 8);
        saveReport(inca, "Liam Patel", true, "ALL_CLEAR", "INFO", "km 12.6",
                "Steps above Pacaymayo recently stabilized; clear skies on Dead Woman's Pass before 10:30 AM.", 24, 22);

        // 7. Seed GPX Workshop Routes
        saveGpx(harishchandra, "Konkan Kada Dawn Loop (No-Crowd Ridge)", "Kedar Kulkarni", 16.8, 1210, 482, 4.9, "OFFLINE_VERIFIED",
                "Bypasses main Saturday bottleneck via Tolarkhind spur. Verified GPS waypoints for all 3 cisterns.");
        saveGpx(kedarkantha, "Frozen Lake Alternate Acclimatization Line", "Vikram Rawat", 23.4, 1710, 914, 4.8, "WINTER_LINE",
                "Adds 200m gentle ridge walk on Day 2 for better sleep at Hargaon high camp.");
        saveGpx(hampta, "Hampta + Chandratal High-Water Crossing", "Tenzin Dorje", 35.1, 2260, 623, 4.9, "OFFLINE_VERIFIED",
                "Marks the exact braided gravel shelf safest for 06:30 AM crossings.");
        saveGpx(ebc, "Gokyo + Cho La Connector GPX Pack", "Pasang Sherpa", 156.0, 6420, 1208, 5.0, "ALTERNATE_CAMP",
                "Adds turquoise Gokyo lakes before joining EBC line; includes emergency lodge coordinates.");
        saveGpx(tmb, "TMB Fastpack Bad-Weather Valley Variants", "Claire Moreau", 164.0, 8950, 745, 4.8, "FASTPACK",
                "Pre-loaded low-elevation detours whenever Col des Fours or Grand Col Ferret closes.");

        // 8. Seed Verified-Completion Gear Reviews
        saveGear(kedarkantha, "Arjun Nair", "Kahtoola MICROspikes", "SAFETY", 5,
                "Zero slippage on icy scree below the final ridge. Worth every gram over cheap strap-on coils.", true, "-6°C hard-pack snow");
        saveGear(harishchandra, "Priya Menon", "Quechua MH500 Waterproof Mid", "FOOTWEAR", 4,
                "Great ankle lock on basalt steps. Took 2 days to fully air out after heavy fog, pair with merino socks.", true, "Wet basalt & mist");
        saveGear(ebc, "Nikhil Verma", "Garmin inReach Mini 2", "NAVIGATION", 5,
                "Check-ins landed reliably from Lobuche and Gorak Shep. Battery still had 64% after 12 days.", true, "5,364m cold alpine");
        saveGear(hampta, "Devika Joshi", "Decathlon Trek 900 Down (-5°C)", "LAYERS", 4,
                "Lofted well inside a breezy dome tent at Shea Goru. Needed a fleece liner only once near Balu Ka Ghera.", true, "0°C river valley wind");

        // 9. Seed Hiker Gear Checklist
        saveChecklist(hiker.getId(), "Digital Trekk Permit QR & Govt ID", "PERMITS", 25, true);
        saveChecklist(hiker.getId(), "Signed Medical Self-Assessment PDF", "PERMITS", 0, true);
        saveChecklist(hiker.getId(), "3-Layer Waterproof Shell Jacket", "LAYERS", 380, true);
        saveChecklist(hiker.getId(), "Merino Base Layer (Long Sleeve)", "LAYERS", 190, false);
        saveChecklist(hiker.getId(), "Down Puffy Jacket (800-fill)", "LAYERS", 340, false);
        saveChecklist(hiker.getId(), "Headlamp + Spare Li-ion Cell", "SAFETY", 95, true);
        saveChecklist(hiker.getId(), "Pulse Oximeter & Diamox Pack", "SAFETY", 60, false);
        saveChecklist(hiker.getId(), "Emergency Foil Bivy Blanket", "SAFETY", 55, true);
        saveChecklist(hiker.getId(), "2L Insulated Hydration Bottles", "ESSENTIAL", 260, true);
        saveChecklist(hiker.getId(), "Offline GPX Loaded on Phone", "ELECTRONICS", 0, true);
        saveChecklist(hiker.getId(), "20,000mAh Cold-Rated Power Bank", "ELECTRONICS", 370, false);
    }

    private Operator saveOperator(String slug, String name, String corridor, boolean indie, String cert,
                                  String ratio, int trust, int gear, int med, int refund, int years,
                                  boolean o2, boolean ins, int expeditions, String bio) {
        Operator o = new Operator();
        o.setSlug(slug);
        o.setName(name);
        o.setCorridor(corridor);
        o.setIndieGuide(indie);
        o.setCertification(cert);
        o.setGuideRatio(ratio);
        o.setTrustScore(trust);
        o.setSafetyGearScore(gear);
        o.setMedicalCertScore(med);
        o.setRefundComplianceScore(refund);
        o.setIncidentFreeYears(years);
        o.setOxygenVerified(o2);
        o.setInsuranceVerified(ins);
        o.setTotalExpeditions(expeditions);
        o.setBio(bio);
        return operatorRepo.save(o);
    }

    private Trek saveTrek(String slug, String title, String subtitle, String corridor, String location,
                          int alt, int reqTier, int days, double km, int gain, String diff,
                          int basePrice, int permitFee, String permitAuth, String permitSummary,
                          String season, String refundPolicy, String theme, String elevCsv,
                          String highlightsCsv, String tagsCsv, String summary, boolean featured,
                          double rating, int completions, String sosChannel, Operator op) {
        Trek t = new Trek();
        t.setSlug(slug);
        t.setTitle(title);
        t.setSubtitle(subtitle);
        t.setCorridor(corridor);
        t.setLocation(location);
        t.setMaxAltitudeM(alt);
        t.setRequiredTierM(reqTier);
        t.setDurationDays(days);
        t.setDistanceKm(km);
        t.setElevationGainM(gain);
        t.setDifficulty(diff);
        t.setBasePriceInr(basePrice);
        t.setPermitFeeInr(permitFee);
        t.setPermitAuthority(permitAuth);
        t.setPermitSummary(permitSummary);
        t.setBestSeason(season);
        t.setRefundPolicySummary(refundPolicy);
        t.setThemeVariant(theme);
        t.setElevationProfileCsv(elevCsv);
        t.setHighlightsCsv(highlightsCsv);
        t.setTagsCsv(tagsCsv);
        t.setSummary(summary);
        t.setFeatured(featured);
        t.setRating(rating);
        t.setVerifiedCompletions(completions);
        t.setSosChannel(sosChannel);
        t.setOperator(op);
        return trekRepo.save(t);
    }

    private TrekBatch saveBatch(Trek trek, LocalDate start, LocalDate end, int max, int booked,
                                int price, String lead, String weather, String alert) {
        TrekBatch b = new TrekBatch();
        b.setTrekId(trek.getId());
        b.setTrekTitle(trek.getTitle());
        b.setStartDate(start);
        b.setEndDate(end);
        b.setMaxSeats(max);
        b.setBookedSeats(booked);
        b.setPriceInr(price);
        b.setLeadGuide(lead);
        b.setWeatherStatus(weather);
        b.setAlertMessage(alert);
        b.setStatus(booked >= max ? "FULL" : (max - booked <= 3 ? "LOW_SEATS" : "OPEN"));
        return batchRepo.save(b);
    }

    private void saveReport(Trek trek, String author, boolean verified, String category,
                            String severity, String km, String summary, int upvotes, int hoursAgo) {
        TrailReport r = new TrailReport();
        r.setTrekId(trek.getId());
        r.setTrekTitle(trek.getTitle());
        r.setTrekSlug(trek.getSlug());
        r.setAuthorName(author);
        r.setVerifiedHiker(verified);
        r.setCategory(category);
        r.setSeverity(severity);
        r.setKmMarker(km);
        r.setSummary(summary);
        r.setUpvotes(upvotes);
        r.setReportedAt(Instant.now().minus(hoursAgo, ChronoUnit.HOURS));
        reportRepo.save(r);
    }

    private void saveGpx(Trek trek, String title, String author, double km, int gain, int dl,
                         double rating, String tag, String notes) {
        GpxRoute g = new GpxRoute();
        g.setTrekId(trek.getId());
        g.setTrekTitle(trek.getTitle());
        g.setTitle(title);
        g.setAuthorName(author);
        g.setDistanceKm(km);
        g.setElevationGainM(gain);
        g.setDownloads(dl);
        g.setRating(rating);
        g.setGpxTag(tag);
        g.setNotes(notes);
        g.setUploadedAt(Instant.now().minus(dl % 20, ChronoUnit.DAYS));
        gpxRepo.save(g);
    }

    private void saveGear(Trek trek, String author, String gearName, String cat, int rating,
                          String verdict, boolean verified, String conditions) {
        GearReview r = new GearReview();
        r.setTrekId(trek.getId());
        r.setTrekTitle(trek.getTitle());
        r.setAuthorName(author);
        r.setGearName(gearName);
        r.setCategory(cat);
        r.setRating(rating);
        r.setVerdict(verdict);
        r.setVerifiedCompletion(verified);
        r.setConditionsTested(conditions);
        r.setCreatedAt(Instant.now().minus(rating * 2L, ChronoUnit.DAYS));
        gearRepo.save(r);
    }

    private void saveChecklist(Long hikerId, String label, String cat, int weight, boolean packed) {
        ChecklistItem c = new ChecklistItem();
        c.setHikerId(hikerId);
        c.setLabel(label);
        c.setCategory(cat);
        c.setWeightGrams(weight);
        c.setPacked(packed);
        checklistRepo.save(c);
    }
}

