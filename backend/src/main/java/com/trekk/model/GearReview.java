package com.trekk.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "gear_reviews")
public class GearReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long trekId;
    private String trekTitle;
    private String authorName;
    private String gearName;
    private String category; // FOOTWEAR, SHELTER, LAYERS, NAVIGATION, SAFETY
    private int rating; // 1-5

    @Column(length = 900)
    private String verdict;

    private boolean verifiedCompletion;
    private String conditionsTested;
    private Instant createdAt;

    public GearReview() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getTrekId() { return trekId; }
    public void setTrekId(Long trekId) { this.trekId = trekId; }
    public String getTrekTitle() { return trekTitle; }
    public void setTrekTitle(String trekTitle) { this.trekTitle = trekTitle; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public String getGearName() { return gearName; }
    public void setGearName(String gearName) { this.gearName = gearName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
    public String getVerdict() { return verdict; }
    public void setVerdict(String verdict) { this.verdict = verdict; }
    public boolean isVerifiedCompletion() { return verifiedCompletion; }
    public void setVerifiedCompletion(boolean verifiedCompletion) { this.verifiedCompletion = verifiedCompletion; }
    public String getConditionsTested() { return conditionsTested; }
    public void setConditionsTested(String conditionsTested) { this.conditionsTested = conditionsTested; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

