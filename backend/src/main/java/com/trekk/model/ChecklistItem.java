package com.trekk.model;

import jakarta.persistence.*;

@Entity
@Table(name = "checklist_items")
public class ChecklistItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long hikerId;
    private String label;
    private String category; // ESSENTIAL, LAYERS, SAFETY, PERMITS, ELECTRONICS
    private int weightGrams;
    private boolean packed;

    public ChecklistItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getHikerId() { return hikerId; }
    public void setHikerId(Long hikerId) { this.hikerId = hikerId; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public int getWeightGrams() { return weightGrams; }
    public void setWeightGrams(int weightGrams) { this.weightGrams = weightGrams; }
    public boolean isPacked() { return packed; }
    public void setPacked(boolean packed) { this.packed = packed; }
}

