package com.trekk.api;

import com.trekk.model.*;
import com.trekk.repo.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/community")
public class CommunityController {

    private final TrailReportRepository reportRepo;
    private final GpxRouteRepository gpxRepo;
    private final GearReviewRepository gearRepo;
    private final TrekRepository trekRepo;
    private final BookingRepository bookingRepo;

    public CommunityController(TrailReportRepository reportRepo,
                               GpxRouteRepository gpxRepo,
                               GearReviewRepository gearRepo,
                               TrekRepository trekRepo,
                               BookingRepository bookingRepo) {
        this.reportRepo = reportRepo;
        this.gpxRepo = gpxRepo;
        this.gearRepo = gearRepo;
        this.trekRepo = trekRepo;
        this.bookingRepo = bookingRepo;
    }

    public record CreateReportRequest(
            @NotNull Long trekId,
            @NotBlank String authorName,
            @NotBlank String category,
            @NotBlank String severity,
            @NotBlank String kmMarker,
            @NotBlank String summary
    ) {}

    public record CreateGpxRequest(
            @NotNull Long trekId,
            @NotBlank String title,
            @NotBlank String authorName,
            @Min(1) double distanceKm,
            @Min(0) int elevationGainM,
            @NotBlank String gpxTag,
            @NotBlank String notes
    ) {}

    public record CreateGearReviewRequest(
            @NotNull Long trekId,
            @NotBlank String authorName,
            @NotBlank String gearName,
            @NotBlank String category,
            @Min(1) @Max(5) int rating,
            @NotBlank String conditionsTested,
            @NotBlank String verdict
    ) {}

    @GetMapping("/reports")
    public List<TrailReport> listReports(@RequestParam(required = false) Long trekId) {
        if (trekId != null) {
            return reportRepo.findByTrekIdOrderByReportedAtDesc(trekId);
        }
        return reportRepo.findAllByOrderByReportedAtDesc();
    }

    @PostMapping("/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public TrailReport createReport(@Valid @RequestBody CreateReportRequest req) {
        Trek trek = trekRepo.findById(req.trekId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trek not found."));

        TrailReport r = new TrailReport();
        r.setTrekId(trek.getId());
        r.setTrekTitle(trek.getTitle());
        r.setTrekSlug(trek.getSlug());
        r.setAuthorName(req.authorName().trim());
        r.setVerifiedHiker(bookingRepo.existsByTrekIdAndBookingStatus(trek.getId(), "COMPLETED"));
        r.setCategory(req.category().trim().toUpperCase());
        r.setSeverity(req.severity().trim().toUpperCase());
        r.setKmMarker(req.kmMarker().trim());
        r.setSummary(req.summary().trim());
        r.setUpvotes(1);
        r.setReportedAt(Instant.now());
        return reportRepo.save(r);
    }

    @PostMapping("/reports/{id}/upvote")
    public TrailReport upvoteReport(@PathVariable Long id) {
        TrailReport r = reportRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found."));
        r.setUpvotes(r.getUpvotes() + 1);
        return reportRepo.save(r);
    }

    @GetMapping("/gpx")
    public List<GpxRoute> listGpx() {
        return gpxRepo.findAllByOrderByDownloadsDesc();
    }

    @PostMapping("/gpx")
    @ResponseStatus(HttpStatus.CREATED)
    public GpxRoute createGpx(@Valid @RequestBody CreateGpxRequest req) {
        Trek trek = trekRepo.findById(req.trekId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trek not found."));

        GpxRoute g = new GpxRoute();
        g.setTrekId(trek.getId());
        g.setTrekTitle(trek.getTitle());
        g.setTitle(req.title().trim());
        g.setAuthorName(req.authorName().trim());
        g.setDistanceKm(req.distanceKm());
        g.setElevationGainM(req.elevationGainM());
        g.setDownloads(1);
        g.setRating(4.8);
        g.setGpxTag(req.gpxTag().trim().toUpperCase());
        g.setNotes(req.notes().trim());
        g.setUploadedAt(Instant.now());
        return gpxRepo.save(g);
    }

    @PostMapping("/gpx/{id}/download")
    public GpxRoute downloadGpx(@PathVariable Long id) {
        GpxRoute g = gpxRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "GPX route not found."));
        g.setDownloads(g.getDownloads() + 1);
        return gpxRepo.save(g);
    }

    @GetMapping("/gear-reviews")
    public List<GearReview> listGearReviews() {
        return gearRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/gear-reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public GearReview createGearReview(@Valid @RequestBody CreateGearReviewRequest req) {
        Trek trek = trekRepo.findById(req.trekId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trek not found."));

        GearReview g = new GearReview();
        g.setTrekId(trek.getId());
        g.setTrekTitle(trek.getTitle());
        g.setAuthorName(req.authorName().trim());
        g.setGearName(req.gearName().trim());
        g.setCategory(req.category().trim().toUpperCase());
        g.setRating(req.rating());
        g.setConditionsTested(req.conditionsTested().trim());
        g.setVerdict(req.verdict().trim());
        g.setVerifiedCompletion(bookingRepo.existsByTrekIdAndBookingStatus(trek.getId(), "COMPLETED"));
        g.setCreatedAt(Instant.now());
        return gearRepo.save(g);
    }
}

