package com.trekk.api;

import com.trekk.model.*;
import com.trekk.repo.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository bookingRepo;
    private final TrekRepository trekRepo;
    private final TrekBatchRepository batchRepo;
    private final HikerProfileRepository hikerRepo;

    public BookingController(BookingRepository bookingRepo,
                             TrekRepository trekRepo,
                             TrekBatchRepository batchRepo,
                             HikerProfileRepository hikerRepo) {
        this.bookingRepo = bookingRepo;
        this.trekRepo = trekRepo;
        this.batchRepo = batchRepo;
        this.hikerRepo = hikerRepo;
    }

    public record CreateBookingRequest(
            @NotNull Long trekId,
            @NotNull Long batchId,
            @NotBlank String hikerName,
            @Email @NotBlank String hikerEmail,
            @NotBlank String emergencyContact,
            @Min(1) int travelers,
            boolean waiverSigned
    ) {}

    public record CancelBookingRequest(
            @NotBlank String reason
    ) {}

    @GetMapping
    public List<Booking> listBookings() {
        return bookingRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Booking createBooking(@Valid @RequestBody CreateBookingRequest req) {
        if (!req.waiverSigned()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Digital safety waiver must be signed before booking.");
        }

        Trek trek = trekRepo.findById(req.trekId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trek not found."));
        TrekBatch batch = batchRepo.findById(req.batchId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found."));

        if (!batch.getTrekId().equals(trek.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected batch does not belong to this trek.");
        }
        if (batch.getBookedSeats() + req.travelers() > batch.getMaxSeats()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Not enough seats remaining in this batch.");
        }

        HikerProfile hiker = hikerRepo.findAll().stream().findFirst().orElse(null);
        if (hiker != null && trek.getRequiredTierM() > hiker.getMaxVerifiedAltitudeM()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Altitude gate: requires verified summit above " + trek.getRequiredTierM() + "m. Complete a qualifying trek first.");
        }

        batch.setBookedSeats(batch.getBookedSeats() + req.travelers());
        int remaining = batch.getMaxSeats() - batch.getBookedSeats();
        batch.setStatus(remaining == 0 ? "FULL" : (remaining <= 3 ? "LOW_SEATS" : "OPEN"));
        batchRepo.save(batch);

        Booking booking = new Booking();
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        booking.setReferenceCode("TRK-2026-" + rand);
        booking.setHikerId(hiker != null ? hiker.getId() : null);
        booking.setHikerName(req.hikerName().trim());
        booking.setHikerEmail(req.hikerEmail().trim());
        booking.setTrekId(trek.getId());
        booking.setTrekSlug(trek.getSlug());
        booking.setTrekTitle(trek.getTitle());
        booking.setTrekCorridor(trek.getCorridor());
        booking.setTrekAltitudeM(trek.getMaxAltitudeM());
        booking.setTrekDistanceKm(trek.getDistanceKm());
        booking.setTrekElevationGainM(trek.getElevationGainM());
        booking.setBatchId(batch.getId());
        booking.setStartDate(batch.getStartDate());
        booking.setEndDate(batch.getEndDate());
        booking.setTravelers(req.travelers());

        int baseAmt = batch.getPriceInr() * req.travelers();
        int permitAmt = trek.getPermitFeeInr() * req.travelers();
        booking.setBaseAmountInr(baseAmt);
        booking.setPermitFeeInr(permitAmt);
        booking.setTotalAmountInr(baseAmt + permitAmt);
        booking.setEscrowStatus("HELD_IN_ESCROW");
        booking.setBookingStatus("CONFIRMED");
        booking.setWaiverSigned(true);
        booking.setWaiverTimestamp(Instant.now().toString());
        booking.setPermitBundleStatus("AUTO_FILED");
        booking.setEmergencyContact(req.emergencyContact().trim());
        booking.setRefundAmountInr(0);
        booking.setCreatedAt(Instant.now());

        return bookingRepo.save(booking);
    }

    @PostMapping("/{id}/cancel")
    @Transactional
    public Booking cancelBooking(@PathVariable Long id, @Valid @RequestBody CancelBookingRequest req) {
        Booking booking = bookingRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found."));
        if (!"CONFIRMED".equals(booking.getBookingStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only confirmed bookings can be cancelled.");
        }

        String reason = req.reason().trim().toUpperCase();
        long daysUntil = ChronoUnit.DAYS.between(LocalDate.now(), booking.getStartDate());
        boolean guaranteedReason = reason.contains("WEATHER") || reason.contains("INJURY") || reason.contains("PERMIT") || reason.contains("MEDICAL");

        int refundAmount;
        String escrowState;
        if (guaranteedReason || daysUntil >= 3) {
            refundAmount = booking.getTotalAmountInr();
            escrowState = "REFUNDED_FULL";
        } else if (daysUntil >= 1) {
            refundAmount = (int) Math.round(booking.getTotalAmountInr() * 0.8);
            escrowState = "REFUNDED_PARTIAL";
        } else {
            refundAmount = (int) Math.round(booking.getBaseAmountInr() * 0.5);
            escrowState = "REFUNDED_PARTIAL";
        }

        booking.setBookingStatus("CANCELLED");
        booking.setEscrowStatus(escrowState);
        booking.setRefundReason(req.reason().trim());
        booking.setRefundAmountInr(refundAmount);

        batchRepo.findById(booking.getBatchId()).ifPresent(batch -> {
            batch.setBookedSeats(Math.max(0, batch.getBookedSeats() - booking.getTravelers()));
            int remaining = batch.getMaxSeats() - batch.getBookedSeats();
            batch.setStatus(remaining <= 3 ? "LOW_SEATS" : "OPEN");
            batchRepo.save(batch);
        });

        return bookingRepo.save(booking);
    }

    @PostMapping("/{id}/complete")
    @Transactional
    public Map<String, Object> completeBooking(@PathVariable Long id) {
        Booking booking = bookingRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found."));
        if (!"CONFIRMED".equals(booking.getBookingStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only confirmed bookings can be marked completed.");
        }

        booking.setBookingStatus("COMPLETED");
        booking.setEscrowStatus("RELEASED_TO_OPERATOR");
        bookingRepo.save(booking);

        trekRepo.findById(booking.getTrekId()).ifPresent(trek -> {
            trek.setVerifiedCompletions(trek.getVerifiedCompletions() + booking.getTravelers());
            trekRepo.save(trek);
        });

        HikerProfile hiker = hikerRepo.findAll().stream().findFirst().orElse(null);
        if (hiker != null) {
            hiker.setVerifiedSummitsCount(hiker.getVerifiedSummitsCount() + 1);
            hiker.setTotalDistanceKm(Math.round((hiker.getTotalDistanceKm() + booking.getTrekDistanceKm()) * 10.0) / 10.0);
            hiker.setTotalElevationGainM(hiker.getTotalElevationGainM() + booking.getTrekElevationGainM());
            if (booking.getTrekAltitudeM() > hiker.getMaxVerifiedAltitudeM()) {
                hiker.setMaxVerifiedAltitudeM(booking.getTrekAltitudeM());
            }
            hikerRepo.save(hiker);
        }

        return Map.of(
                "booking", booking,
                "profile", hiker != null ? hiker : Map.of()
        );
    }
}

