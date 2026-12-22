package com.trekk.repo;

import com.trekk.model.GpxRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GpxRouteRepository extends JpaRepository<GpxRoute, Long> {
    List<GpxRoute> findAllByOrderByDownloadsDesc();
    List<GpxRoute> findByTrekIdOrderByDownloadsDesc(Long trekId);
}

