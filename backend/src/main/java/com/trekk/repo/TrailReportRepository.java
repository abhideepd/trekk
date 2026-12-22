package com.trekk.repo;

import com.trekk.model.TrailReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrailReportRepository extends JpaRepository<TrailReport, Long> {
    List<TrailReport> findAllByOrderByReportedAtDesc();
    List<TrailReport> findByTrekIdOrderByReportedAtDesc(Long trekId);
}

