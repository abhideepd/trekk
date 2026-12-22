package com.trekk.repo;

import com.trekk.model.HikerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface HikerProfileRepository extends JpaRepository<HikerProfile, Long> {
    Optional<HikerProfile> findByHandle(String handle);
}

