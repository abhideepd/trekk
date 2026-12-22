package com.trekk.repo;

import com.trekk.model.TrekBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrekBatchRepository extends JpaRepository<TrekBatch, Long> {
    List<TrekBatch> findByTrekIdOrderByStartDateAsc(Long trekId);
    List<TrekBatch> findAllByOrderByStartDateAsc();
}

