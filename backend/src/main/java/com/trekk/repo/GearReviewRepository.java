package com.trekk.repo;

import com.trekk.model.GearReview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GearReviewRepository extends JpaRepository<GearReview, Long> {
    List<GearReview> findAllByOrderByCreatedAtDesc();
    List<GearReview> findByTrekIdOrderByCreatedAtDesc(Long trekId);
}

