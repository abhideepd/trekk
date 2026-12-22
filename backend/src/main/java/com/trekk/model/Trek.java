package com.trekk.model;

import jakarta.persistence.*;

@Entity
@Table(name = "treks")
public class Trek {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String title;

    private String subtitle;
    private String corridor; // WESTERN_GHATS, UTTARAKHAND, HIMACHAL, INTERNATIONAL
    private String location;
    private int maxAltitudeM;
    private int requiredTierM; // Achievement unlock requirement (0 = open to all)
    private int durationDays;
    private double distanceKm;
    private int elevationGainM;
    private String difficulty; // EASY, MODERATE, CHALLENGING, EXPEDITION
    private int basePriceInr;
    private int permitFeeInr;
    private String permitAuthority;

    @Column(length = 600)
    private String permitSummary;

    private String bestSeason;
    private String refundPolicySummary;
    private String themeVariant; // ghats, garhwal, himachal, everest, andes, kili, alps

    @Column(length = 400)
    private String elevationProfileCsv; // comma-separated altitudes for SVG profile

    @Column(length = 1200)
    private String highlightsCsv;

    @Column(length = 600)
    private String tagsCsv;

    @Column(length = 1200)
    private String summary;

    private boolean featured;
    private double rating;
    private int verifiedCompletions;
    private String sosChannel;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "operator_id")
    private Operator operator;

    public Trek() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }
    public String getCorridor() { return corridor; }
    public void setCorridor(String corridor) { this.corridor = corridor; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public int getMaxAltitudeM() { return maxAltitudeM; }
    public void setMaxAltitudeM(int maxAltitudeM) { this.maxAltitudeM = maxAltitudeM; }
    public int getRequiredTierM() { return requiredTierM; }
    public void setRequiredTierM(int requiredTierM) { this.requiredTierM = requiredTierM; }
    public int getDurationDays() { return durationDays; }
    public void setDurationDays(int durationDays) { this.durationDays = durationDays; }
    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }
    public int getElevationGainM() { return elevationGainM; }
    public void setElevationGainM(int elevationGainM) { this.elevationGainM = elevationGainM; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public int getBasePriceInr() { return basePriceInr; }
    public void setBasePriceInr(int basePriceInr) { this.basePriceInr = basePriceInr; }
    public int getPermitFeeInr() { return permitFeeInr; }
    public void setPermitFeeInr(int permitFeeInr) { this.permitFeeInr = permitFeeInr; }
    public String getPermitAuthority() { return permitAuthority; }
    public void setPermitAuthority(String permitAuthority) { this.permitAuthority = permitAuthority; }
    public String getPermitSummary() { return permitSummary; }
    public void setPermitSummary(String permitSummary) { this.permitSummary = permitSummary; }
    public String getBestSeason() { return bestSeason; }
    public void setBestSeason(String bestSeason) { this.bestSeason = bestSeason; }
    public String getRefundPolicySummary() { return refundPolicySummary; }
    public void setRefundPolicySummary(String refundPolicySummary) { this.refundPolicySummary = refundPolicySummary; }
    public String getThemeVariant() { return themeVariant; }
    public void setThemeVariant(String themeVariant) { this.themeVariant = themeVariant; }
    public String getElevationProfileCsv() { return elevationProfileCsv; }
    public void setElevationProfileCsv(String elevationProfileCsv) { this.elevationProfileCsv = elevationProfileCsv; }
    public String getHighlightsCsv() { return highlightsCsv; }
    public void setHighlightsCsv(String highlightsCsv) { this.highlightsCsv = highlightsCsv; }
    public String getTagsCsv() { return tagsCsv; }
    public void setTagsCsv(String tagsCsv) { this.tagsCsv = tagsCsv; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public int getVerifiedCompletions() { return verifiedCompletions; }
    public void setVerifiedCompletions(int verifiedCompletions) { this.verifiedCompletions = verifiedCompletions; }
    public String getSosChannel() { return sosChannel; }
    public void setSosChannel(String sosChannel) { this.sosChannel = sosChannel; }
    public Operator getOperator() { return operator; }
    public void setOperator(Operator operator) { this.operator = operator; }
}

