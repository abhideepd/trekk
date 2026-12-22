package com.trekk.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String referenceCode;
    private Long hikerId;
    private String hikerName;
    private String hikerEmail;
    private Long trekId;
    private String trekSlug;
    private String trekTitle;
    private String trekCorridor;
    private int trekAltitudeM;
    private double trekDistanceKm;
    private int trekElevationGainM;
    private Long batchId;
    private LocalDate startDate;
    private LocalDate endDate;
    private int travelers;
    private int baseAmountInr;
    private int permitFeeInr;
    private int totalAmountInr;
    private String escrowStatus; // HELD_IN_ESCROW, RELEASED_TO_OPERATOR, REFUNDED_FULL, REFUNDED_PARTIAL
    private String bookingStatus; // CONFIRMED, CANCELLED, COMPLETED
    private boolean waiverSigned;
    private String waiverTimestamp;
    private String permitBundleStatus; // AUTO_FILED, APPROVED, READY
    private String emergencyContact;
    private String refundReason;
    private int refundAmountInr;
    private Instant createdAt;

    public Booking() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getReferenceCode() { return referenceCode; }
    public void setReferenceCode(String referenceCode) { this.referenceCode = referenceCode; }
    public Long getHikerId() { return hikerId; }
    public void setHikerId(Long hikerId) { this.hikerId = hikerId; }
    public String getHikerName() { return hikerName; }
    public void setHikerName(String hikerName) { this.hikerName = hikerName; }
    public String getHikerEmail() { return hikerEmail; }
    public void setHikerEmail(String hikerEmail) { this.hikerEmail = hikerEmail; }
    public Long getTrekId() { return trekId; }
    public void setTrekId(Long trekId) { this.trekId = trekId; }
    public String getTrekSlug() { return trekSlug; }
    public void setTrekSlug(String trekSlug) { this.trekSlug = trekSlug; }
    public String getTrekTitle() { return trekTitle; }
    public void setTrekTitle(String trekTitle) { this.trekTitle = trekTitle; }
    public String getTrekCorridor() { return trekCorridor; }
    public void setTrekCorridor(String trekCorridor) { this.trekCorridor = trekCorridor; }
    public int getTrekAltitudeM() { return trekAltitudeM; }
    public void setTrekAltitudeM(int trekAltitudeM) { this.trekAltitudeM = trekAltitudeM; }
    public double getTrekDistanceKm() { return trekDistanceKm; }
    public void setTrekDistanceKm(double trekDistanceKm) { this.trekDistanceKm = trekDistanceKm; }
    public int getTrekElevationGainM() { return trekElevationGainM; }
    public void setTrekElevationGainM(int trekElevationGainM) { this.trekElevationGainM = trekElevationGainM; }
    public Long getBatchId() { return batchId; }
    public void setBatchId(Long batchId) { this.batchId = batchId; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public int getTravelers() { return travelers; }
    public void setTravelers(int travelers) { this.travelers = travelers; }
    public int getBaseAmountInr() { return baseAmountInr; }
    public void setBaseAmountInr(int baseAmountInr) { this.baseAmountInr = baseAmountInr; }
    public int getPermitFeeInr() { return permitFeeInr; }
    public void setPermitFeeInr(int permitFeeInr) { this.permitFeeInr = permitFeeInr; }
    public int getTotalAmountInr() { return totalAmountInr; }
    public void setTotalAmountInr(int totalAmountInr) { this.totalAmountInr = totalAmountInr; }
    public String getEscrowStatus() { return escrowStatus; }
    public void setEscrowStatus(String escrowStatus) { this.escrowStatus = escrowStatus; }
    public String getBookingStatus() { return bookingStatus; }
    public void setBookingStatus(String bookingStatus) { this.bookingStatus = bookingStatus; }
    public boolean isWaiverSigned() { return waiverSigned; }
    public void setWaiverSigned(boolean waiverSigned) { this.waiverSigned = waiverSigned; }
    public String getWaiverTimestamp() { return waiverTimestamp; }
    public void setWaiverTimestamp(String waiverTimestamp) { this.waiverTimestamp = waiverTimestamp; }
    public String getPermitBundleStatus() { return permitBundleStatus; }
    public void setPermitBundleStatus(String permitBundleStatus) { this.permitBundleStatus = permitBundleStatus; }
    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
    public String getRefundReason() { return refundReason; }
    public void setRefundReason(String refundReason) { this.refundReason = refundReason; }
    public int getRefundAmountInr() { return refundAmountInr; }
    public void setRefundAmountInr(int refundAmountInr) { this.refundAmountInr = refundAmountInr; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

