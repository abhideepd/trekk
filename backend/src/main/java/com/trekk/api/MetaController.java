package com.trekk.api;

import com.trekk.repo.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/meta")
public class MetaController {

    private final TrekRepository trekRepo;
    private final OperatorRepository operatorRepo;
    private final BookingRepository bookingRepo;
    private final TrailReportRepository reportRepo;
    private final GpxRouteRepository gpxRepo;

    public MetaController(TrekRepository trekRepo,
                          OperatorRepository operatorRepo,
                          BookingRepository bookingRepo,
                          TrailReportRepository reportRepo,
                          GpxRouteRepository gpxRepo) {
        this.trekRepo = trekRepo;
        this.operatorRepo = operatorRepo;
        this.bookingRepo = bookingRepo;
        this.reportRepo = reportRepo;
        this.gpxRepo = gpxRepo;
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        long activeEscrowTotal = bookingRepo.findAll().stream()
                .filter(b -> "HELD_IN_ESCROW".equals(b.getEscrowStatus()))
                .mapToLong(b -> b.getTotalAmountInr())
                .sum();
        long indieOperators = operatorRepo.findAll().stream().filter(o -> o.isIndieGuide()).count();
        double avgTrust = operatorRepo.findAll().stream()
                .mapToInt(o -> o.getTrustScore())
                .average()
                .orElse(0);

        return Map.of(
                "totalTreks", trekRepo.count(),
                "verifiedOperators", operatorRepo.count(),
                "indieGuides", indieOperators,
                "avgTrustScore", Math.round(avgTrust * 10.0) / 10.0,
                "liveReports", reportRepo.count(),
                "gpxRoutes", gpxRepo.count(),
                "escrowProtectedInr", activeEscrowTotal
        );
    }
}

