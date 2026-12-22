package com.trekk.api;

import com.trekk.model.*;
import com.trekk.repo.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/treks")
public class TrekController {

    private final TrekRepository trekRepo;
    private final TrekBatchRepository batchRepo;
    private final TrailReportRepository reportRepo;
    private final GpxRouteRepository gpxRepo;
    private final GearReviewRepository gearRepo;

    public TrekController(TrekRepository trekRepo,
                          TrekBatchRepository batchRepo,
                          TrailReportRepository reportRepo,
                          GpxRouteRepository gpxRepo,
                          GearReviewRepository gearRepo) {
        this.trekRepo = trekRepo;
        this.batchRepo = batchRepo;
        this.reportRepo = reportRepo;
        this.gpxRepo = gpxRepo;
        this.gearRepo = gearRepo;
    }

    @GetMapping
    public List<Trek> listTreks(
            @RequestParam(required = false) String corridor,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) Boolean indieOnly,
            @RequestParam(required = false) String q
    ) {
        String search = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        return trekRepo.findAll().stream()
                .filter(t -> corridor == null || corridor.isBlank() || "ALL".equalsIgnoreCase(corridor)
                        || t.getCorridor().equalsIgnoreCase(corridor))
                .filter(t -> difficulty == null || difficulty.isBlank() || "ALL".equalsIgnoreCase(difficulty)
                        || t.getDifficulty().equalsIgnoreCase(difficulty))
                .filter(t -> !Boolean.TRUE.equals(indieOnly)
                        || (t.getOperator() != null && t.getOperator().isIndieGuide()))
                .filter(t -> search.isEmpty()
                        || t.getTitle().toLowerCase(Locale.ROOT).contains(search)
                        || t.getLocation().toLowerCase(Locale.ROOT).contains(search)
                        || (t.getTagsCsv() != null && t.getTagsCsv().toLowerCase(Locale.ROOT).contains(search))
                        || (t.getOperator() != null && t.getOperator().getName().toLowerCase(Locale.ROOT).contains(search)))
                .sorted(Comparator.comparing(Trek::isFeatured).reversed()
                        .thenComparing(Comparator.comparingDouble(Trek::getRating).reversed()))
                .collect(Collectors.toList());
    }

    @GetMapping("/{slug}")
    public Map<String, Object> getTrekDetail(@PathVariable String slug) {
        Trek trek = trekRepo.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trek not found: " + slug));

        List<TrekBatch> batches = batchRepo.findByTrekIdOrderByStartDateAsc(trek.getId());
        List<TrailReport> reports = reportRepo.findByTrekIdOrderByReportedAtDesc(trek.getId());
        List<GpxRoute> gpxRoutes = gpxRepo.findByTrekIdOrderByDownloadsDesc(trek.getId());
        List<GearReview> gearReviews = gearRepo.findByTrekIdOrderByCreatedAtDesc(trek.getId());

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("trek", trek);
        payload.put("batches", batches);
        payload.put("reports", reports);
        payload.put("gpxRoutes", gpxRoutes);
        payload.put("gearReviews", gearReviews);
        return payload;
    }
}

