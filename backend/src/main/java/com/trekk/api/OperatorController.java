package com.trekk.api;

import com.trekk.model.*;
import com.trekk.repo.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/operators")
public class OperatorController {

    private final OperatorRepository operatorRepo;
    private final TrekRepository trekRepo;
    private final TrekBatchRepository batchRepo;
    private final BookingRepository bookingRepo;

    public OperatorController(OperatorRepository operatorRepo,
                              TrekRepository trekRepo,
                              TrekBatchRepository batchRepo,
                              BookingRepository bookingRepo) {
        this.operatorRepo = operatorRepo;
        this.trekRepo = trekRepo;
        this.batchRepo = batchRepo;
        this.bookingRepo = bookingRepo;
    }

    public record CreateBatchRequest(
            @NotNull Long trekId,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @Min(2) int maxSeats,
            @Min(500) int priceInr,
            @NotBlank String leadGuide,
            String alertMessage
    ) {}

    public record UpdateAlertRequest(
            @NotBlank String weatherStatus,
            @NotBlank String alertMessage
    ) {}

    @GetMapping
    public List<Operator> listOperators() {
        return operatorRepo.findAll();
    }

    @GetMapping("/workspace")
    public Map<String, Object> workspaceSummary() {
        List<Booking> bookings = bookingRepo.findAllByOrderByCreatedAtDesc();
        long heldInEscrow = bookings.stream()
                .filter(b -> "HELD_IN_ESCROW".equals(b.getEscrowStatus()))
                .mapToLong(Booking::getTotalAmountInr).sum();
        long releasedPayouts = bookings.stream()
                .filter(b -> "RELEASED_TO_OPERATOR".equals(b.getEscrowStatus()))
                .mapToLong(Booking::getTotalAmountInr).sum();
        long refundedTotal = bookings.stream()
                .mapToLong(Booking::getRefundAmountInr).sum();
        long waiversSigned = bookings.stream().filter(Booking::isWaiverSigned).count();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("operators", operatorRepo.findAll());
        res.put("batches", batchRepo.findAllByOrderByStartDateAsc());
        res.put("bookings", bookings);
        res.put("treks", trekRepo.findAll());
        res.put("heldInEscrowInr", heldInEscrow);
        res.put("releasedPayoutsInr", releasedPayouts);
        res.put("refundedInr", refundedTotal);
        res.put("waiversSigned", waiversSigned);
        return res;
    }

    @PostMapping("/batches")
    @ResponseStatus(HttpStatus.CREATED)
    public TrekBatch createBatch(@Valid @RequestBody CreateBatchRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date must be on or after start date.");
        }
        Trek trek = trekRepo.findById(req.trekId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trek not found."));

        TrekBatch batch = new TrekBatch();
        batch.setTrekId(trek.getId());
        batch.setTrekTitle(trek.getTitle());
        batch.setStartDate(req.startDate());
        batch.setEndDate(req.endDate());
        batch.setMaxSeats(req.maxSeats());
        batch.setBookedSeats(0);
        batch.setPriceInr(req.priceInr());
        batch.setLeadGuide(req.leadGuide().trim());
        batch.setWeatherStatus("CLEAR");
        batch.setAlertMessage(req.alertMessage() == null || req.alertMessage().isBlank()
                ? "Batch published via Trekk Guide OS. Automated weather feed armed."
                : req.alertMessage().trim());
        batch.setStatus("OPEN");
        return batchRepo.save(batch);
    }

    @PatchMapping("/batches/{id}/alert")
    public TrekBatch updateBatchAlert(@PathVariable Long id, @Valid @RequestBody UpdateAlertRequest req) {
        TrekBatch batch = batchRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found."));
        batch.setWeatherStatus(req.weatherStatus().trim().toUpperCase());
        batch.setAlertMessage(req.alertMessage().trim());
        return batchRepo.save(batch);
    }
}

