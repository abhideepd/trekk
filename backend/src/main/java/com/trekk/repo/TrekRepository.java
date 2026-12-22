package com.trekk.repo;

import com.trekk.model.Trek;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TrekRepository extends JpaRepository<Trek, Long> {
    Optional<Trek> findBySlug(String slug);
    List<Trek> findByCorridorIgnoreCase(String corridor);
}

