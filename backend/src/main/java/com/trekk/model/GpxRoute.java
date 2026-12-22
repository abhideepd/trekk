package com.trekk.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "gpx_routes")
public class GpxRoute {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long trekId;
    private String trekTitle;
    private String title;
    private String authorName;
    private double distanceKm;
    private int elevationGainM;
    private int downloads;
    private double rating;
    private String gpxTag; // OFFLINE_VERIFIED, ALTERNATE_CAMP, WINTER_LINE, FASTPACK

    @Column(length = 700)
    private String notes;

    private Instant uploadedAt;

    public GpxRoute() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getTrekId() { return trekId; }
    public void setTrekId(Long trekId) { this.trekId = trekId; }
    public String getTrekTitle() { return trekTitle; }
    public void setTrekTitle(String trekTitle) { this.trekTitle = trekTitle; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }
    public int getElevationGainM() { return elevationGainM; }
    public void setElevationGainM(int elevationGainM) { this.elevationGainM = elevationGainM; }
    public int getDownloads() { return downloads; }
    public void setDownloads(int downloads) { this.downloads = downloads; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public String getGpxTag() { return gpxTag; }
    public void setGpxTag(String gpxTag) { this.gpxTag = gpxTag; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
}

