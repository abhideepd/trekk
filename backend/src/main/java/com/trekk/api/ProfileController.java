package com.trekk.api;

import com.trekk.model.Booking;
import com.trekk.model.ChecklistItem;
import com.trekk.model.HikerProfile;
import com.trekk.repo.BookingRepository;
import com.trekk.repo.ChecklistItemRepository;
import com.trekk.repo.HikerProfileRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final HikerProfileRepository hikerRepo;
    private final BookingRepository bookingRepo;
    private final ChecklistItemRepository checklistRepo;

    public ProfileController(HikerProfileRepository hikerRepo,
                             BookingRepository bookingRepo,
                             ChecklistItemRepository checklistRepo) {
        this.hikerRepo = hikerRepo;
        this.bookingRepo = bookingRepo;
        this.checklistRepo = checklistRepo;
    }

    public record CreateChecklistRequest(
            @NotBlank String label,
            @NotBlank String category,
            @Min(0) int weightGrams
    ) {}

    public record UpdateEmergencyRequest(
            @NotBlank String displayName,
            @NotBlank String homeBase,
            @NotBlank String bloodGroup,
            @NotBlank String emergencyContact
    ) {}

    @GetMapping
    public Map<String, Object> getProfile() {
        HikerProfile profile = currentProfile();
        List<Booking> bookings = bookingRepo.findAllByOrderByCreatedAtDesc();
        List<ChecklistItem> checklist = checklistRepo.findByHikerIdOrderByCategoryAscIdAsc(profile.getId());

        int maxAlt = profile.getMaxVerifiedAltitudeM();
        List<Map<String, Object>> tiers = List.of(
                Map.of("label", "Trailhead Explorer", "altitudeM", 0, "unlocked", true, "perks", "Access to day hikes & Western Ghats weekends"),
                Map.of("label", "Ridge Walker", "altitudeM", 2500, "unlocked", maxAlt >= 2500, "perks", "Unlocks monsoon & refuge circuits"),
                Map.of("label", "Alpine Pass", "altitudeM", 3500, "unlocked", maxAlt >= 3500, "perks", "Unlocks Roopkund, EBC & winter summits"),
                Map.of("label", "High Altitude", "altitudeM", 4500, "unlocked", maxAlt >= 4500, "perks", "Unlocks Pin Parvati & Kilimanjaro Lemosho"),
                Map.of("label", "5,000m+ Expedition", "altitudeM", 5000, "unlocked", maxAlt >= 5000, "perks", "Priority technical permits & Sherpa co-op rates")
        );

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("profile", profile);
        res.put("bookings", bookings);
        res.put("checklist", checklist);
        res.put("tiers", tiers);
        return res;
    }

    @PatchMapping
    public HikerProfile updateProfile(@Valid @RequestBody UpdateEmergencyRequest req) {
        HikerProfile profile = currentProfile();
        profile.setDisplayName(req.displayName().trim());
        profile.setHomeBase(req.homeBase().trim());
        profile.setBloodGroup(req.bloodGroup().trim().toUpperCase());
        profile.setEmergencyContact(req.emergencyContact().trim());
        return hikerRepo.save(profile);
    }

    @PostMapping("/checklist")
    @ResponseStatus(HttpStatus.CREATED)
    public ChecklistItem addItem(@Valid @RequestBody CreateChecklistRequest req) {
        HikerProfile profile = currentProfile();
        ChecklistItem item = new ChecklistItem();
        item.setHikerId(profile.getId());
        item.setLabel(req.label().trim());
        item.setCategory(req.category().trim().toUpperCase());
        item.setWeightGrams(req.weightGrams());
        item.setPacked(false);
        return checklistRepo.save(item);
    }

    @PatchMapping("/checklist/{id}/toggle")
    public ChecklistItem toggleItem(@PathVariable Long id) {
        ChecklistItem item = checklistRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Checklist item not found."));
        item.setPacked(!item.isPacked());
        return checklistRepo.save(item);
    }

    @DeleteMapping("/checklist/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(@PathVariable Long id) {
        checklistRepo.deleteById(id);
    }

    private HikerProfile currentProfile() {
        return hikerRepo.findAll().stream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No hiker profile found."));
    }
}

