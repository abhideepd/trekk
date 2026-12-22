package com.trekk.model;

import jakarta.persistence.*;

@Entity
@Table(name = "hiker_profiles")
public class HikerProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String handle;

    private String displayName;
    private String homeBase;
    private String email;
    private String bloodGroup;
    private String emergencyContact;
    private int maxVerifiedAltitudeM;
    private double totalDistanceKm;
    private int totalElevationGainM;
    private int verifiedSummitsCount;

    @Column(length = 600)
    private String bio;

    public HikerProfile() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getHandle() { return handle; }
    public void setHandle(String handle) { this.handle = handle; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public String getHomeBase() { return homeBase; }
    public void setHomeBase(String homeBase) { this.homeBase = homeBase; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
    public int getMaxVerifiedAltitudeM() { return maxVerifiedAltitudeM; }
    public void setMaxVerifiedAltitudeM(int maxVerifiedAltitudeM) { this.maxVerifiedAltitudeM = maxVerifiedAltitudeM; }
    public double getTotalDistanceKm() { return totalDistanceKm; }
    public void setTotalDistanceKm(double totalDistanceKm) { this.totalDistanceKm = totalDistanceKm; }
    public int getTotalElevationGainM() { return totalElevationGainM; }
    public void setTotalElevationGainM(int totalElevationGainM) { this.totalElevationGainM = totalElevationGainM; }
    public int getVerifiedSummitsCount() { return verifiedSummitsCount; }
    public void setVerifiedSummitsCount(int verifiedSummitsCount) { this.verifiedSummitsCount = verifiedSummitsCount; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
}

