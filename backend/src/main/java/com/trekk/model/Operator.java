package com.trekk.model;

import jakarta.persistence.*;

@Entity
@Table(name = "operators")
public class Operator {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    private String corridor;
    private boolean indieGuide;
    private String certification;
    private String guideRatio;
    private int trustScore;
    private int safetyGearScore;
    private int medicalCertScore;
    private int refundComplianceScore;
    private int incidentFreeYears;
    private boolean oxygenVerified;
    private boolean insuranceVerified;
    private int totalExpeditions;

    @Column(length = 800)
    private String bio;

    public Operator() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCorridor() { return corridor; }
    public void setCorridor(String corridor) { this.corridor = corridor; }
    public boolean isIndieGuide() { return indieGuide; }
    public void setIndieGuide(boolean indieGuide) { this.indieGuide = indieGuide; }
    public String getCertification() { return certification; }
    public void setCertification(String certification) { this.certification = certification; }
    public String getGuideRatio() { return guideRatio; }
    public void setGuideRatio(String guideRatio) { this.guideRatio = guideRatio; }
    public int getTrustScore() { return trustScore; }
    public void setTrustScore(int trustScore) { this.trustScore = trustScore; }
    public int getSafetyGearScore() { return safetyGearScore; }
    public void setSafetyGearScore(int safetyGearScore) { this.safetyGearScore = safetyGearScore; }
    public int getMedicalCertScore() { return medicalCertScore; }
    public void setMedicalCertScore(int medicalCertScore) { this.medicalCertScore = medicalCertScore; }
    public int getRefundComplianceScore() { return refundComplianceScore; }
    public void setRefundComplianceScore(int refundComplianceScore) { this.refundComplianceScore = refundComplianceScore; }
    public int getIncidentFreeYears() { return incidentFreeYears; }
    public void setIncidentFreeYears(int incidentFreeYears) { this.incidentFreeYears = incidentFreeYears; }
    public boolean isOxygenVerified() { return oxygenVerified; }
    public void setOxygenVerified(boolean oxygenVerified) { this.oxygenVerified = oxygenVerified; }
    public boolean isInsuranceVerified() { return insuranceVerified; }
    public void setInsuranceVerified(boolean insuranceVerified) { this.insuranceVerified = insuranceVerified; }
    public int getTotalExpeditions() { return totalExpeditions; }
    public void setTotalExpeditions(int totalExpeditions) { this.totalExpeditions = totalExpeditions; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
}

