package com.trekk.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trail_reports")
public class TrailReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long trekId;
    private String trekTitle;
    private String trekSlug;
    private String authorName;
    private boolean verifiedHiker;
    private String category; // TRAIL_DAMAGE, WATER_SOURCE, SNOW_LINE, WEATHER, PERMIT_CHECK, ALL_CLEAR
    private String severity; // INFO, CAUTION, CRITICAL
    private String kmMarker;

    @Column(length = 900)
    private String summary;

    private int upvotes;
    private Instant reportedAt;

    public TrailReport() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getTrekId() { return trekId; }
    public void setTrekId(Long trekId) { this.trekId = trekId; }
    public String getTrekTitle() { return trekTitle; }
    public void setTrekTitle(String trekTitle) { this.trekTitle = trekTitle; }
    public String getTrekSlug() { return trekSlug; }
    public void setTrekSlug(String trekSlug) { this.trekSlug = trekSlug; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public boolean isVerifiedHiker() { return verifiedHiker; }
    public void setVerifiedHiker(boolean verifiedHiker) { this.verifiedHiker = verifiedHiker; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public String getKmMarker() { return kmMarker; }
    public void setKmMarker(String kmMarker) { this.kmMarker = kmMarker; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public int getUpvotes() { return upvotes; }
    public void setUpvotes(int upvotes) { this.upvotes = upvotes; }
    public Instant getReportedAt() { return reportedAt; }
    public void setReportedAt(Instant reportedAt) { this.reportedAt = reportedAt; }
}

