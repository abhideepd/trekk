package com.trekk.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "trek_batches")
public class TrekBatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long trekId;
    private String trekTitle;
    private LocalDate startDate;
    private LocalDate endDate;
    private int maxSeats;
    private int bookedSeats;
    private int priceInr;
    private String leadGuide;
    private String weatherStatus; // CLEAR, CAUTION, ADVISORY
    private String alertMessage;
    private String status; // OPEN, LOW_SEATS, FULL, COMPLETED, CANCELLED

    public TrekBatch() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getTrekId() { return trekId; }
    public void setTrekId(Long trekId) { this.trekId = trekId; }
    public String getTrekTitle() { return trekTitle; }
    public void setTrekTitle(String trekTitle) { this.trekTitle = trekTitle; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public int getMaxSeats() { return maxSeats; }
    public void setMaxSeats(int maxSeats) { this.maxSeats = maxSeats; }
    public int getBookedSeats() { return bookedSeats; }
    public void setBookedSeats(int bookedSeats) { this.bookedSeats = bookedSeats; }
    public int getPriceInr() { return priceInr; }
    public void setPriceInr(int priceInr) { this.priceInr = priceInr; }
    public String getLeadGuide() { return leadGuide; }
    public void setLeadGuide(String leadGuide) { this.leadGuide = leadGuide; }
    public String getWeatherStatus() { return weatherStatus; }
    public void setWeatherStatus(String weatherStatus) { this.weatherStatus = weatherStatus; }
    public String getAlertMessage() { return alertMessage; }
    public void setAlertMessage(String alertMessage) { this.alertMessage = alertMessage; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

